import { createHash } from 'node:crypto';
export const SKILLS_SH_ORIGIN = 'https://www.skills.sh';
const DEFAULT_SEARCH_LIMIT = 15;
const MAX_SEARCH_LIMIT = 30;
const DEFAULT_TIMEOUT_MS = 12_000;
const DETAIL_CONCURRENCY = 4;
const DETAIL_CACHE_TTL_MS = 5 * 60 * 1000;
const DETAIL_CACHE_MAX_ENTRIES = 200;
const MAX_SNAPSHOT_FILES = 500;
const MAX_SNAPSHOT_TOTAL_BYTES = 20 * 1024 * 1024;
export class SkillsShError extends Error {
    code;
    status;
    constructor(code, message, status, options) {
        super(message, options);
        this.name = 'SkillsShError';
        this.code = code;
        this.status = status;
    }
}
const CATALOG_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;
/** Validate and normalize a Skills.sh Catalog ID to keep every URL on https://www.skills.sh/. */
export function normalizeCatalogId(raw) {
    const trimmed = raw.trim().replace(/^\/+|\/+$/g, '');
    const segments = trimmed.split('/');
    if (segments.length < 2 ||
        segments.length > 4 ||
        segments.some((seg) => !seg || seg === '.' || seg === '..' || !CATALOG_SEGMENT_RE.test(seg))) {
        throw new SkillsShError('INVALID_CATALOG_ID', `Invalid Skills.sh catalog ID: ${raw}`, 400);
    }
    return segments.join('/');
}
function computeSnapshotDigest(files) {
    const hasher = createHash('sha256');
    const sorted = [...files].sort((a, b) => a.path.localeCompare(b.path));
    for (const file of sorted) {
        hasher.update(file.path);
        hasher.update('\0');
        hasher.update(file.contents);
        hasher.update('\0');
    }
    return hasher.digest('hex');
}
function decodeHtmlEntities(input) {
    return input
        .replaceAll('&amp;', '&')
        .replaceAll('&quot;', '"')
        .replaceAll('&#39;', "'")
        .replaceAll('&#x27;', "'")
        .replaceAll('&lt;', '<')
        .replaceAll('&gt;', '>')
        .replace(/\s+/g, ' ')
        .trim();
}
/** Parse a skill description from Skills.sh detail HTML (JSON-LD first, then meta tags). */
export function extractDescriptionFromHtml(html) {
    const ldPattern = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    for (const match of html.matchAll(ldPattern)) {
        const rawJson = match[1]?.trim();
        if (!rawJson)
            continue;
        try {
            const parsed = JSON.parse(rawJson);
            const nodes = Array.isArray(parsed) ? parsed : [parsed];
            for (const node of nodes) {
                if (node?.['@type'] === 'SoftwareApplication' && typeof node.description === 'string' && node.description.trim()) {
                    return decodeHtmlEntities(node.description);
                }
            }
        }
        catch {
            // Ignore malformed JSON-LD script blocks and keep scanning.
        }
    }
    const metaPatterns = [
        /<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
        /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["'][^>]*>/i,
        /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
    ];
    for (const re of metaPatterns) {
        const match = html.match(re);
        if (match?.[1]?.trim()) {
            return decodeHtmlEntities(match[1]);
        }
    }
    return '';
}
async function mapConcurrent(items, limit, worker) {
    const results = new Array(items.length);
    let nextIndex = 0;
    async function runWorker() {
        while (nextIndex < items.length) {
            const current = nextIndex++;
            results[current] = await worker(items[current]);
        }
    }
    const workers = Array.from({ length: Math.min(limit, items.length) }, () => runWorker());
    await Promise.all(workers);
    return results;
}
export class SkillsShClient {
    fetchImpl;
    timeoutMs;
    detailCache = new Map();
    constructor(options = {}) {
        this.fetchImpl = options.fetch ?? globalThis.fetch;
        this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    }
    buildUrl(pathname, params) {
        const url = new URL(pathname, SKILLS_SH_ORIGIN);
        if (url.origin !== SKILLS_SH_ORIGIN) {
            throw new SkillsShError('INVALID_CATALOG_ID', 'Refused non-Skills.sh URL', 400);
        }
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                url.searchParams.set(k, v);
            }
        }
        return url.toString();
    }
    async search(query, options = {}) {
        const trimmed = query.trim();
        if (trimmed.length < 2) {
            throw new SkillsShError('QUERY_TOO_SHORT', 'Search query must be at least 2 characters.', 400);
        }
        const rawLimit = options.limit ?? DEFAULT_SEARCH_LIMIT;
        const limit = Math.min(Math.max(1, Math.trunc(rawLimit)), MAX_SEARCH_LIMIT);
        const searchUrl = this.buildUrl('/api/search', { q: trimmed, limit: String(limit) });
        let response;
        try {
            response = await this.fetchImpl(searchUrl, {
                headers: { accept: 'application/json' },
                signal: AbortSignal.timeout(this.timeoutMs),
            });
        }
        catch (error) {
            throw new SkillsShError('NETWORK_ERROR', 'Failed to reach Skills.sh search API.', 502, { cause: error });
        }
        if (!response.ok) {
            if (response.status === 400) {
                throw new SkillsShError('QUERY_TOO_SHORT', 'Search query must be at least 2 characters.', 400);
            }
            throw new SkillsShError('UPSTREAM_ERROR', `Skills.sh search returned HTTP ${response.status}.`, 502);
        }
        let payload;
        try {
            payload = (await response.json());
        }
        catch (error) {
            throw new SkillsShError('UPSTREAM_ERROR', 'Skills.sh search returned invalid JSON.', 502, { cause: error });
        }
        const rawSkills = Array.isArray(payload.skills) ? payload.skills : [];
        const normalized = [];
        for (const item of rawSkills) {
            if (typeof item.id !== 'string' || typeof item.name !== 'string')
                continue;
            let catalogId;
            try {
                catalogId = normalizeCatalogId(item.id);
            }
            catch {
                continue;
            }
            const source = typeof item.source === 'string' && item.source.trim()
                ? item.source.trim()
                : catalogId.split('/').slice(0, -1).join('/');
            const installs = typeof item.installs === 'number' && Number.isFinite(item.installs) ? item.installs : 0;
            normalized.push({
                catalogId,
                name: item.name.trim(),
                source,
                installs,
                url: this.buildUrl(`/${catalogId}`),
            });
        }
        const enriched = await mapConcurrent(normalized, DETAIL_CONCURRENCY, async (item) => {
            const detail = await this.fetchDetailMetadata(item.catalogId);
            return {
                ...item,
                description: detail.description,
                sourceAvailability: detail.sourceAvailability,
            };
        });
        return {
            query: trimmed,
            skills: enriched,
            count: enriched.length,
        };
    }
    /** Download the complete Snapshot (files + upstream Content Hash) from Skills.sh exclusively. */
    async fetchSnapshot(rawCatalogId) {
        const catalogId = normalizeCatalogId(rawCatalogId);
        const encodedPath = catalogId.split('/').map(encodeURIComponent).join('/');
        const downloadUrl = this.buildUrl(`/api/download/${encodedPath}`);
        let response;
        try {
            response = await this.fetchImpl(downloadUrl, {
                headers: { accept: 'application/json' },
                signal: AbortSignal.timeout(this.timeoutMs),
            });
        }
        catch (error) {
            throw new SkillsShError('NETWORK_ERROR', 'Failed to reach Skills.sh download API.', 502, { cause: error });
        }
        if (response.status === 404 || response.status === 410) {
            throw new SkillsShError('SOURCE_UNAVAILABLE', `Skill "${catalogId}" is no longer available on Skills.sh (HTTP ${response.status}).`, 404);
        }
        if (!response.ok) {
            throw new SkillsShError('UPSTREAM_ERROR', `Skills.sh download returned HTTP ${response.status}.`, 502);
        }
        const contentType = response.headers.get('content-type') ?? '';
        if (contentType && !contentType.toLowerCase().includes('json')) {
            throw new SkillsShError('SOURCE_UNAVAILABLE', `Skill "${catalogId}" does not provide a downloadable Skills.sh snapshot.`, 404);
        }
        let payload;
        try {
            payload = (await response.json());
        }
        catch (error) {
            throw new SkillsShError('SOURCE_UNAVAILABLE', `Skills.sh returned an unreadable snapshot for "${catalogId}".`, 404, {
                cause: error,
            });
        }
        if (!Array.isArray(payload.files) || payload.files.length === 0) {
            throw new SkillsShError('SOURCE_UNAVAILABLE', `Skills.sh snapshot for "${catalogId}" contains no files.`, 404);
        }
        if (payload.files.length > MAX_SNAPSHOT_FILES) {
            throw new SkillsShError('UPSTREAM_ERROR', `Snapshot exceeds maximum file count (${MAX_SNAPSHOT_FILES}).`, 502);
        }
        const files = [];
        let totalBytes = 0;
        for (const rawFile of payload.files) {
            if (typeof rawFile !== 'object' ||
                rawFile === null ||
                typeof rawFile.path !== 'string' ||
                typeof rawFile.contents !== 'string') {
                throw new SkillsShError('UPSTREAM_ERROR', 'Snapshot contains malformed file entry.', 502);
            }
            const path = rawFile.path;
            const contents = rawFile.contents;
            totalBytes += Buffer.byteLength(contents, 'utf8');
            if (totalBytes > MAX_SNAPSHOT_TOTAL_BYTES) {
                throw new SkillsShError('UPSTREAM_ERROR', 'Snapshot exceeds maximum size limit.', 502);
            }
            files.push({ path, contents });
        }
        const hash = typeof payload.hash === 'string' && payload.hash.trim().length > 0
            ? payload.hash.trim()
            : computeSnapshotDigest(files);
        return { catalogId, files, hash };
    }
    async fetchDetailMetadata(catalogId) {
        const now = Date.now();
        const cached = this.detailCache.get(catalogId);
        if (cached && cached.expiresAt > now) {
            return { description: cached.description, sourceAvailability: cached.sourceAvailability };
        }
        const pageUrl = this.buildUrl(`/${catalogId}`);
        try {
            const response = await this.fetchImpl(pageUrl, {
                headers: { accept: 'text/html' },
                signal: AbortSignal.timeout(this.timeoutMs),
            });
            if (response.status === 404 || response.status === 410) {
                const entry = {
                    description: '',
                    sourceAvailability: 'unavailable',
                    expiresAt: now + DETAIL_CACHE_TTL_MS,
                };
                this.rememberDetail(catalogId, entry);
                return entry;
            }
            if (!response.ok) {
                return { description: '', sourceAvailability: 'network-error' };
            }
            const html = await response.text();
            const description = extractDescriptionFromHtml(html);
            const entry = {
                description,
                sourceAvailability: 'available',
                expiresAt: now + DETAIL_CACHE_TTL_MS,
            };
            this.rememberDetail(catalogId, entry);
            return entry;
        }
        catch {
            return { description: '', sourceAvailability: 'network-error' };
        }
    }
    rememberDetail(catalogId, entry) {
        if (this.detailCache.size >= DETAIL_CACHE_MAX_ENTRIES) {
            const oldestKey = this.detailCache.keys().next().value;
            if (oldestKey !== undefined)
                this.detailCache.delete(oldestKey);
        }
        this.detailCache.set(catalogId, entry);
    }
}
