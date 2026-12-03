/** Mirrors @deepseek-ai/dsh-skill's exact kebab-case skill name grammar. */
export declare const DSH_SKILL_NAME_RE: RegExp;
export declare class PathSafetyError extends Error {
    readonly code = "PATH_UNSAFE";
    readonly status = 400;
    constructor(message: string);
}
export declare function isValidLocalSkillName(name: string): boolean;
export declare function assertValidLocalSkillName(name: string): string;
/** Deterministically derive a DSH-discoverable kebab-case Local Skill Name. */
export declare function toLocalSkillName(raw: string): string;
/** Validate a relative file path inside a downloaded Snapshot before writing anything to disk. */
export declare function assertSafeRelativeSnapshotPath(rawPath: string): string;
/** Lexically resolve a strict descendant inside `rootDir` (never `rootDir` itself, never escaping). */
export declare function resolveConfinedChild(rootDir: string, ...segments: string[]): string;
/**
 * Verify post-resolution realpath containment and reject any symbolic links along the target chain.
 * Protects against pre-planted symlink escapes even before the target file exists.
 */
export declare function assertRealPathConfined(rootDir: string, targetPath: string): Promise<string>;
