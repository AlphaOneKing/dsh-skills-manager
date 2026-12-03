export declare const STATE_DIR_NAME = ".skills-manager";
export declare const MANIFEST_FILE_NAME = "manifest.json";
export declare const STAGING_DIR_NAME = "staging";
export declare const BACKUPS_DIR_NAME = "backups";
export interface ResolveSkillDirectoryOptions {
    dshHome?: string;
    env?: NodeJS.ProcessEnv;
}
/** Resolve the DSH home directory (`dshHome` override > `$DSH_HOME` > `~/.dsh`). */
export declare function resolveDshHome(options?: ResolveSkillDirectoryOptions): string;
/** Resolve the DSH Skill Directory (`$DSH_HOME/skills`). */
export declare function resolveSkillDirectory(options?: ResolveSkillDirectoryOptions): string;
/** Resolve the plugin-owned State Directory inside the Skill Directory. */
export declare function resolveStateDirectory(skillDir: string): string;
