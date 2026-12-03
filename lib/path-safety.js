import { lstat, realpath } from 'node:fs/promises';
import { dirname, isAbsolute, posix, relative, resolve, sep } from 'node:path';
import { STATE_DIR_NAME } from "./paths.js";
/** Mirrors @deepseek-ai/dsh-skill's exact kebab-case skill name grammar. */
export const DSH_SKILL_NAME_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESERVED_NAMES = new Set(['.', '..', STATE_DIR_NAME, '.system']);
const MAX_LOCAL_SKILL_NAME_LEN = 128;
export class PathSafetyError extends Error {
    code = 'PATH_UNSAFE';
    status = 400;
    constructor(message) {
        super(message);
        this.name = 'PathSafetyError';
    }
}
export function isValidLocalSkillName(name) {
    if (!name || name.length > MAX_LOCAL_SKILL_NAME_LEN)
        return false;
    if (RESERVED_NAMES.has(name))
        return false;
    return DSH_SKILL_NAME_RE.test(name);
}
export function assertValidLocalSkillName(name) {
    if (!isValidLocalSkillName(name)) {
        throw new PathSafetyError(`Invalid Local Skill Name "${name}": must be kebab-case inside the Skill Directory.`);
    }
    return name;
}
/** Deterministically derive a DSH-discoverable kebab-case Local Skill Name. */
export function toLocalSkillName(raw) {
    const sanitized = raw
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, MAX_LOCAL_SKILL_NAME_LEN)
        .replace(/-+$/g, '');
    return assertValidLocalSkillName(sanitized);
}
/** Validate a relative file path inside a downloaded Snapshot before writing anything to disk. */
export function assertSafeRelativeSnapshotPath(rawPath) {
    if (typeof rawPath !== 'string' || rawPath.length === 0) {
        throw new PathSafetyError('Snapshot file path must be a non-empty string.');
    }
    if (rawPath.includes('\0')) {
        throw new PathSafetyError('Snapshot file path contains a null byte.');
    }
    if (rawPath.includes('\\')) {
        throw new PathSafetyError(`Snapshot file path contains forbidden backslash: ${rawPath}`);
    }
    if (rawPath.startsWith('/') || /^[a-zA-Z]:/.test(rawPath)) {
        throw new PathSafetyError(`Snapshot file path must be relative: ${rawPath}`);
    }
    const rawSegments = rawPath.split('/');
    if (rawSegments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
        throw new PathSafetyError(`Snapshot file path contains unsafe segment: ${rawPath}`);
    }
    const normalized = posix.normalize(rawPath);
    if (!normalized ||
        normalized === '.' ||
        normalized === '..' ||
        normalized.startsWith('../') ||
        posix.isAbsolute(normalized)) {
        throw new PathSafetyError(`Snapshot file path escapes skill root: ${rawPath}`);
    }
    if (normalized.split('/')[0] === STATE_DIR_NAME) {
        throw new PathSafetyError(`Snapshot file path collides with reserved State Directory: ${rawPath}`);
    }
    return normalized;
}
/** Lexically resolve a strict descendant inside `rootDir` (never `rootDir` itself, never escaping). */
export function resolveConfinedChild(rootDir, ...segments) {
    const resolvedRoot = resolve(rootDir);
    const target = resolve(resolvedRoot, ...segments);
    const rel = relative(resolvedRoot, target);
    if (!rel || rel === '.' || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
        throw new PathSafetyError(`Resolved path "${target}" escapes Skill Directory "${resolvedRoot}".`);
    }
    return target;
}
function isAbsentError(error) {
    const code = error?.code;
    return code === 'ENOENT' || code === 'ENOTDIR';
}
/**
 * Verify post-resolution realpath containment and reject any symbolic links along the target chain.
 * Protects against pre-planted symlink escapes even before the target file exists.
 */
export async function assertRealPathConfined(rootDir, targetPath) {
    const resolvedRoot = resolve(rootDir);
    const resolvedTarget = resolveConfinedChild(resolvedRoot, relative(resolvedRoot, resolve(targetPath)));
    const realRoot = await realpath(resolvedRoot);
    // Walk every intermediate segment inside rootDir to reject any symlink component.
    const relSegments = relative(resolvedRoot, resolvedTarget).split(sep).filter(Boolean);
    let walk = resolvedRoot;
    for (const segment of relSegments) {
        walk = resolve(walk, segment);
        try {
            const info = await lstat(walk);
            if (info.isSymbolicLink()) {
                throw new PathSafetyError(`Symbolic link "${walk}" is not allowed inside Skill Directory mutations.`);
            }
        }
        catch (error) {
            if (error instanceof PathSafetyError)
                throw error;
            if (isAbsentError(error))
                break;
            throw error;
        }
    }
    // Resolve the deepest existing ancestor via realpath and verify strict containment inside realRoot.
    let probe = resolvedTarget;
    while (true) {
        try {
            const realProbe = await realpath(probe);
            const relReal = relative(realRoot, realProbe);
            const insideRoot = realProbe === realRoot ||
                (relReal.length > 0 && relReal !== '..' && !relReal.startsWith(`..${sep}`) && !isAbsolute(relReal));
            if (!insideRoot) {
                throw new PathSafetyError(`Real path "${realProbe}" resolves outside Skill Directory "${realRoot}".`);
            }
            if (probe === resolvedTarget && realProbe === realRoot) {
                throw new PathSafetyError('Target path cannot be the Skill Directory root itself.');
            }
            return resolvedTarget;
        }
        catch (error) {
            if (error instanceof PathSafetyError)
                throw error;
            if (!isAbsentError(error))
                throw error;
            const parent = dirname(probe);
            if (parent === probe) {
                throw new PathSafetyError(`Could not verify ancestor containment for "${resolvedTarget}".`);
            }
            probe = parent;
        }
    }
}
