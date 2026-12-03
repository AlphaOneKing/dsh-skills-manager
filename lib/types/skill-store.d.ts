import type { InstallSkillRequest, InstallSkillResponse, ManagedSkillRecord, ManagedSkillView, SkillUpdateCheckResult, UninstallSkillResponse, UpdateSkillResponse } from './shared/types.ts';
import { SkillsShClient, type SnapshotFile } from './skills-sh-client.ts';
export type SkillStoreErrorCode = 'ALREADY_INSTALLED' | 'INVALID_SNAPSHOT' | 'NOT_FOUND' | 'WRITE_FAILED';
export declare class SkillStoreError extends Error {
    readonly code: SkillStoreErrorCode;
    readonly status: number;
    readonly details?: Record<string, unknown>;
    constructor(code: SkillStoreErrorCode, message: string, status: number, options?: {
        cause?: unknown;
        details?: Record<string, unknown>;
    });
}
export interface StateManifest {
    version: 1;
    skills: Record<string, ManagedSkillRecord>;
}
export interface SkillStoreOptions {
    skillDir: string;
    skillsClient: SkillsShClient;
    now?: () => Date;
}
export declare class SkillStore {
    readonly skillDir: string;
    readonly stateDir: string;
    readonly manifestPath: string;
    private readonly skillsClient;
    private readonly now;
    constructor(options: SkillStoreOptions);
    private ensureDirectories;
    protected readManifest(): Promise<StateManifest>;
    protected writeManifest(manifest: StateManifest): Promise<void>;
    protected inspectManagedSkill(record: ManagedSkillRecord): Promise<ManagedSkillView>;
    listManaged(): Promise<ManagedSkillView[]>;
    protected stageSnapshotFiles(stagingDir: string, files: readonly SnapshotFile[], options: {
        localSkillName: string;
        fallbackDescription?: string;
        catalogId: string;
    }): Promise<{
        frontmatterNormalized: boolean;
        resolvedDescription: string;
    }>;
    protected pathExistsRaw(targetPath: string): Promise<boolean>;
    protected swapStagedIntoTarget(stagedDir: string, targetDir: string, backupDir: string, commitManifest: () => Promise<void>): Promise<void>;
    install(request: InstallSkillRequest): Promise<InstallSkillResponse>;
    /** Compare one or all Managed Skills against upstream Skills.sh Content Hashes without mutating disk. */
    checkUpdates(options?: {
        localSkillName?: string;
    }): Promise<SkillUpdateCheckResult[]>;
    /** Atomically update a Managed Skill using staging + backup-and-swap inside the Skill Directory. */
    update(localSkillName: string): Promise<UpdateSkillResponse>;
    /** Safely uninstall a Managed Skill after verifying ownership and strict Skill Directory containment. */
    uninstall(localSkillName: string): Promise<UninstallSkillResponse>;
}
