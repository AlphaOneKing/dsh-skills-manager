import { homedir } from 'node:os'
import { join, resolve } from 'node:path'

export const STATE_DIR_NAME = '.skills-manager'
export const MANIFEST_FILE_NAME = 'manifest.json'
export const STAGING_DIR_NAME = 'staging'
export const BACKUPS_DIR_NAME = 'backups'

export interface ResolveSkillDirectoryOptions {
  dshHome?: string
  env?: NodeJS.ProcessEnv
}

/** Resolve the DSH home directory (`dshHome` override > `$DSH_HOME` > `~/.dsh`). */
export function resolveDshHome(options: ResolveSkillDirectoryOptions = {}): string {
  const explicit = options.dshHome?.trim()
  if (explicit) return resolve(explicit)
  const env = options.env ?? process.env
  const fromEnv = env.DSH_HOME?.trim()
  if (fromEnv) return resolve(fromEnv)
  return join(homedir(), '.dsh')
}

/** Resolve the DSH Skill Directory (`$DSH_HOME/skills`). */
export function resolveSkillDirectory(options: ResolveSkillDirectoryOptions = {}): string {
  return resolve(resolveDshHome(options), 'skills')
}

/** Resolve the plugin-owned State Directory inside the Skill Directory. */
export function resolveStateDirectory(skillDir: string): string {
  return resolve(skillDir, STATE_DIR_NAME)
}
