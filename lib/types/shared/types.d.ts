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
