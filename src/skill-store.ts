import { randomUUID } from 'node:crypto'
import { lstat, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { normalizeSkillMarkdownForDsh, validateSkillMdForDsh } from './frontmatter.ts'
import {
  PathSafetyError,
  assertRealPathConfined,
  assertSafeRelativeSnapshotPath,
  assertValidLocalSkillName,
  resolveConfinedChild,
  toLocalSkillName,
} from './path-safety.ts'
import { BACKUPS_DIR_NAME, MANIFEST_FILE_NAME, STAGING_DIR_NAME, resolveStateDirectory } from './paths.ts'
import type {
  InstallSkillRequest,
  InstallSkillResponse,
  ManagedSkillRecord,
  ManagedSkillView,
} from './shared/types.ts'
import { SKILLS_SH_ORIGIN, SkillsShClient, normalizeCatalogId, type SnapshotFile } from './skills-sh-client.ts'

export type SkillStoreErrorCode =
  | 'ALREADY_INSTALLED'
  | 'INVALID_SNAPSHOT'
  | 'NOT_FOUND'
  | 'WRITE_FAILED'

export class SkillStoreError extends Error {
  readonly code: SkillStoreErrorCode
  readonly status: number
  readonly details?: Record<string, unknown>

  constructor(
    code: SkillStoreErrorCode,
    message: string,
    status: number,
    options?: { cause?: unknown; details?: Record<string, unknown> },
  ) {
    super(message, { cause: options?.cause })
    this.name = 'SkillStoreError'
    this.code = code
    this.status = status
    this.details = options?.details
  }
}

interface StateManifest {
  version: 1
  skills: Record<string, ManagedSkillRecord>
}

export interface SkillStoreOptions {
  skillDir: string
  skillsClient: SkillsShClient
  now?: () => Date
}

function isAbsentError(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code
  return code === 'ENOENT' || code === 'ENOTDIR'
}

export class SkillStore {
  readonly skillDir: string
  readonly stateDir: string
  readonly manifestPath: string
  private readonly skillsClient: SkillsShClient
  private readonly now: () => Date

  constructor(options: SkillStoreOptions) {
    this.skillDir = resolve(options.skillDir)
    this.stateDir = resolveStateDirectory(this.skillDir)
    this.manifestPath = join(this.stateDir, MANIFEST_FILE_NAME)
    this.skillsClient = options.skillsClient
    this.now = options.now ?? (() => new Date())
  }

  private async ensureDirectories(): Promise<void> {
    await mkdir(this.skillDir, { recursive: true })
    await mkdir(this.stateDir, { recursive: true })
    await assertRealPathConfined(this.skillDir, this.stateDir)
  }

  protected async readManifest(): Promise<StateManifest> {
    try {
      const raw = await readFile(this.manifestPath, 'utf8')
      const parsed = JSON.parse(raw) as Partial<StateManifest>
      if (parsed && typeof parsed === 'object' && parsed.skills && typeof parsed.skills === 'object') {
        return { version: 1, skills: { ...parsed.skills } }
      }
      return { version: 1, skills: {} }
    } catch (error) {
      if (isAbsentError(error)) return { version: 1, skills: {} }
      throw new SkillStoreError('WRITE_FAILED', 'Failed to read State Manifest.', 500, { cause: error })
    }
  }

  protected async writeManifest(manifest: StateManifest): Promise<void> {
    await this.ensureDirectories()
    const tempPath = join(this.stateDir, `${MANIFEST_FILE_NAME}.${randomUUID()}.tmp`)
    await assertRealPathConfined(this.skillDir, tempPath)
    await assertRealPathConfined(this.skillDir, this.manifestPath)
    await writeFile(tempPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
    await rename(tempPath, this.manifestPath)
  }

  protected async inspectManagedSkill(record: ManagedSkillRecord): Promise<ManagedSkillView> {
    let existsOnDisk = false
    let discoverableByDsh = false
    try {
      const skillPath = resolveConfinedChild(this.skillDir, assertValidLocalSkillName(record.localSkillName))
      const stat = await lstat(skillPath)
      if (stat.isDirectory()) {
        existsOnDisk = true
        const skillMd = await readFile(join(skillPath, 'SKILL.md'), 'utf8')
        discoverableByDsh = validateSkillMdForDsh(skillMd).valid
      }
    } catch {
      existsOnDisk = false
      discoverableByDsh = false
    }
    return {
      ...record,
      existsOnDisk,
      discoverableByDsh,
    }
  }

  async listManaged(): Promise<ManagedSkillView[]> {
    const manifest = await this.readManifest()
    const records = Object.values(manifest.skills).sort((a, b) => a.localSkillName.localeCompare(b.localSkillName))
    return Promise.all(records.map((record) => this.inspectManagedSkill(record)))
  }

  protected async stageSnapshotFiles(
    stagingDir: string,
    files: readonly SnapshotFile[],
    options: { localSkillName: string; fallbackDescription?: string; catalogId: string },
  ): Promise<{ frontmatterNormalized: boolean; resolvedDescription: string }> {
    const validatedFiles: Array<{ relPath: string; contents: string }> = []
    let skillMdIndex = -1
    for (const file of files) {
      const relPath = assertSafeRelativeSnapshotPath(file.path)
      if (relPath === 'SKILL.md') skillMdIndex = validatedFiles.length
      validatedFiles.push({ relPath, contents: file.contents })
    }
    if (skillMdIndex < 0) {
      throw new SkillStoreError(
        'INVALID_SNAPSHOT',
        `Snapshot for "${options.catalogId}" does not contain a root SKILL.md file.`,
        422,
      )
    }

    const skillMdFile = validatedFiles[skillMdIndex]!
    const normalized = normalizeSkillMarkdownForDsh(skillMdFile.contents, {
      localSkillName: options.localSkillName,
      fallbackDescription: options.fallbackDescription,
      catalogId: options.catalogId,
    })
    validatedFiles[skillMdIndex] = { relPath: 'SKILL.md', contents: normalized.content }

    await mkdir(stagingDir, { recursive: true })
    await assertRealPathConfined(this.skillDir, stagingDir)

    for (const file of validatedFiles) {
      const destPath = resolveConfinedChild(stagingDir, file.relPath)
      await mkdir(dirname(destPath), { recursive: true })
      await assertRealPathConfined(this.skillDir, destPath)
      await writeFile(destPath, file.contents, 'utf8')
    }

    return {
      frontmatterNormalized: normalized.changed,
      resolvedDescription: normalized.description,
    }
  }

  protected async pathExistsRaw(targetPath: string): Promise<boolean> {
    try {
      await lstat(targetPath)
      return true
    } catch (error) {
      if (isAbsentError(error)) return false
      throw error
    }
  }

  protected async swapStagedIntoTarget(
    stagedDir: string,
    targetDir: string,
    backupDir: string,
    commitManifest: () => Promise<void>,
  ): Promise<void> {
    const hadExisting = await this.pathExistsRaw(targetDir)
    if (hadExisting) {
      // Strictly reject symlinks or anything resolving outside skillDir BEFORE moving or overwriting.
      await assertRealPathConfined(this.skillDir, targetDir)
      await mkdir(dirname(backupDir), { recursive: true })
      await assertRealPathConfined(this.skillDir, backupDir)
      await rename(targetDir, backupDir)
    }

    try {
      await rename(stagedDir, targetDir)
      await commitManifest()
    } catch (error) {
      // Roll back to previous directory if promotion or manifest persistence failed.
      await rm(targetDir, { recursive: true, force: true }).catch(() => {})
      if (hadExisting) {
        await rename(backupDir, targetDir).catch(() => {})
      }
      throw error
    }

    if (hadExisting) {
      await rm(backupDir, { recursive: true, force: true }).catch(() => {})
    }
  }

  async install(request: InstallSkillRequest): Promise<InstallSkillResponse> {
    const catalogId = normalizeCatalogId(request.catalogId)
    const fallbackName = catalogId.split('/').at(-1) ?? catalogId
    const localSkillName = toLocalSkillName(request.name?.trim() || fallbackName)

    await this.ensureDirectories()
    const targetDir = resolveConfinedChild(this.skillDir, localSkillName)

    // Always verify target containment BEFORE checking overwrite or mutating disk.
    await assertRealPathConfined(this.skillDir, targetDir)

    const manifest = await this.readManifest()
    const existingByCatalog = Object.values(manifest.skills).find((s) => s.catalogId === catalogId)
    const existingByName = manifest.skills[localSkillName]
    const existsOnDisk = await this.pathExistsRaw(targetDir)
    const alreadyExists = Boolean(existingByCatalog || existingByName || existsOnDisk)

    if (alreadyExists && request.overwrite !== true) {
      const collisionKind = existingByCatalog || existingByName ? 'managed' : 'unmanaged-dir'
      throw new SkillStoreError(
        'ALREADY_INSTALLED',
        collisionKind === 'managed'
          ? `Skill "${localSkillName}" is already installed. Confirm overwrite to reinstall.`
          : `Directory "${localSkillName}" already exists in the Skill Directory. Confirm overwrite to replace it.`,
        409,
        { details: { localSkillName, catalogId, collisionKind } },
      )
    }

    // Download Snapshot strictly from Skills.sh before mutating any files.
    const snapshot = await this.skillsClient.fetchSnapshot(catalogId)

    const runId = randomUUID()
    const stagingDir = resolveConfinedChild(this.stateDir, STAGING_DIR_NAME, runId)
    const backupDir = resolveConfinedChild(this.stateDir, BACKUPS_DIR_NAME, runId)

    try {
      const { frontmatterNormalized, resolvedDescription } = await this.stageSnapshotFiles(stagingDir, snapshot.files, {
        localSkillName,
        fallbackDescription: request.description,
        catalogId,
      })

      const timestamp = this.now().toISOString()
      const previous = existingByName ?? existingByCatalog
      const derivedSource = request.source?.trim() || catalogId.split('/').slice(0, -1).join('/')
      const nextRecord: ManagedSkillRecord = {
        catalogId,
        localSkillName,
        name: request.name?.trim() || fallbackName,
        description: request.description?.trim() || resolvedDescription,
        source: derivedSource,
        installs: typeof request.installs === 'number' && Number.isFinite(request.installs) ? request.installs : 0,
        url: request.url?.startsWith(`${SKILLS_SH_ORIGIN}/`) ? request.url : `${SKILLS_SH_ORIGIN}/${catalogId}`,
        installedHash: snapshot.hash,
        installedAt: previous?.installedAt ?? timestamp,
        updatedAt: timestamp,
        frontmatterNormalized,
      }

      const nextManifest: StateManifest = {
        version: 1,
        skills: { ...manifest.skills },
      }
      if (existingByCatalog && existingByCatalog.localSkillName !== localSkillName) {
        delete nextManifest.skills[existingByCatalog.localSkillName]
      }
      nextManifest.skills[localSkillName] = nextRecord

      await this.swapStagedIntoTarget(stagingDir, targetDir, backupDir, () => this.writeManifest(nextManifest))

      const view = await this.inspectManagedSkill(nextRecord)
      return {
        skill: view,
        overwritten: alreadyExists,
        frontmatterNormalized,
      }
    } catch (error) {
      await rm(stagingDir, { recursive: true, force: true }).catch(() => {})
      if (error instanceof PathSafetyError || error instanceof SkillStoreError) throw error
      throw error
    }
  }
}
