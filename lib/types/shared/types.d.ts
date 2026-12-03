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
