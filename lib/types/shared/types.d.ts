export type SourceAvailability = 'available' | 'unavailable' | 'network-error';
export interface HealthResponse {
    ok: true;
    plugin: 'dsh-skills-manager';
    version: string;
    skillDir: string;
}
export interface ApiErrorResponse {
    error: string;
    code?: string;
}
export interface CatalogSkill {
    catalogId: string;
    name: string;
    description: string;
    source: string;
    installs: number;
    url: string;
    sourceAvailability: SourceAvailability;
}
export interface SearchResponse {
    query: string;
    skills: CatalogSkill[];
    count: number;
}
export interface ManagedSkillRecord {
    catalogId: string;
    localSkillName: string;
    name: string;
    description: string;
    source: string;
    installs: number;
    url: string;
    installedHash: string;
    installedAt: string;
    updatedAt: string;
    frontmatterNormalized: boolean;
}
export interface ManagedSkillView extends ManagedSkillRecord {
    existsOnDisk: boolean;
    discoverableByDsh: boolean;
}
export interface InstalledSkillsResponse {
    skills: ManagedSkillView[];
    skillDir: string;
}
export interface InstallSkillRequest {
    catalogId: string;
    name?: string;
    description?: string;
    source?: string;
    installs?: number;
    url?: string;
    overwrite?: boolean;
}
export interface InstallSkillResponse {
    skill: ManagedSkillView;
    overwritten: boolean;
    frontmatterNormalized: boolean;
}
