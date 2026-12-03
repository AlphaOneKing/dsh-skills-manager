import type { SearchResponse } from './shared/types.ts';
export declare const SKILLS_SH_ORIGIN = "https://www.skills.sh";
export type SkillsShErrorCode = 'QUERY_TOO_SHORT' | 'INVALID_CATALOG_ID' | 'NETWORK_ERROR' | 'UPSTREAM_ERROR' | 'SOURCE_UNAVAILABLE';
export declare class SkillsShError extends Error {
    readonly code: SkillsShErrorCode;
    readonly status: number;
    constructor(code: SkillsShErrorCode, message: string, status: number, options?: {
        cause?: unknown;
    });
}
export interface SnapshotFile {
    path: string;
    contents: string;
}
export interface SkillSnapshot {
    catalogId: string;
    files: SnapshotFile[];
    hash: string;
}
export interface SkillsShClientOptions {
    fetch?: typeof fetch;
    timeoutMs?: number;
}
/** Validate and normalize a Skills.sh Catalog ID to keep every URL on https://www.skills.sh/. */
export declare function normalizeCatalogId(raw: string): string;
/** Parse a skill description from Skills.sh detail HTML (JSON-LD first, then meta tags). */
export declare function extractDescriptionFromHtml(html: string): string;
export declare class SkillsShClient {
    private readonly fetchImpl;
    private readonly timeoutMs;
    private readonly detailCache;
    constructor(options?: SkillsShClientOptions);
    private buildUrl;
    search(query: string, options?: {
        limit?: number;
    }): Promise<SearchResponse>;
    /** Download the complete Snapshot (files + upstream Content Hash) from Skills.sh exclusively. */
    fetchSnapshot(rawCatalogId: string): Promise<SkillSnapshot>;
    private fetchDetailMetadata;
    private rememberDetail;
}
