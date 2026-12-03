import { HttpError, readJsonBody, refuseUnadmitted, sendJson } from "./http.js";
import { PathSafetyError } from "./path-safety.js";
import { SkillStore, SkillStoreError } from "./skill-store.js";
import { SkillsShClient, SkillsShError } from "./skills-sh-client.js";
export const ROUTE_PREFIX = '/dsh-skills-manager';
function parseQuery(request) {
    try {
        return new URL(request.url ?? '/', 'http://localhost').searchParams;
    }
    catch {
        return new URLSearchParams();
    }
}
function sendKnownError(response, error, fallbackMessage) {
    if (error instanceof HttpError || error instanceof SkillsShError || error instanceof PathSafetyError) {
        sendJson(response, error.status, { error: error.message, code: error.code });
        return;
    }
    if (error instanceof SkillStoreError) {
        sendJson(response, error.status, {
            error: error.message,
            code: error.code,
            ...(error.details ? { details: error.details } : {}),
        });
        return;
    }
    sendJson(response, 500, {
        error: error instanceof Error ? error.message : fallbackMessage,
        code: 'INTERNAL_ERROR',
    });
}
/** Register plugin HTTP routes on DSH's webServer and return a single disposer. */
export function mountSkillsRoutes(options) {
    const skillsClient = options.skillsClient ?? new SkillsShClient();
    const skillStore = options.skillStore ?? new SkillStore({ skillDir: options.skillDir, skillsClient });
    const register = (route) => options.webServer.register({
        ...route,
        handler: async (request, response) => {
            if (refuseUnadmitted(request, response, options.requestGate))
                return;
            await route.handler(request, response);
        },
    });
    const disposers = [
        register({
            kind: 'exact',
            path: `${ROUTE_PREFIX}/health`,
            handler: (request, response) => {
                if (request.method !== 'GET') {
                    response.writeHead(405, { allow: 'GET' });
                    response.end();
                    return;
                }
                const payload = {
                    ok: true,
                    plugin: 'dsh-skills-manager',
                    version: options.version,
                    skillDir: options.skillDir,
                };
                sendJson(response, 200, payload);
            },
        }),
        register({
            kind: 'exact',
            path: `${ROUTE_PREFIX}/search`,
            handler: async (request, response) => {
                if (request.method !== 'GET') {
                    response.writeHead(405, { allow: 'GET' });
                    response.end();
                    return;
                }
                const params = parseQuery(request);
                const query = params.get('q') ?? '';
                const rawLimit = params.get('limit');
                const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined;
                const limit = parsedLimit !== undefined && Number.isFinite(parsedLimit) ? parsedLimit : undefined;
                try {
                    const result = await skillsClient.search(query, { limit });
                    sendJson(response, 200, result);
                }
                catch (error) {
                    sendKnownError(response, error, 'Unexpected search failure.');
                }
            },
        }),
        register({
            kind: 'exact',
            path: `${ROUTE_PREFIX}/installed`,
            handler: async (request, response) => {
                if (request.method !== 'GET') {
                    response.writeHead(405, { allow: 'GET' });
                    response.end();
                    return;
                }
                try {
                    const skills = await skillStore.listManaged();
                    const payload = {
                        skills,
                        skillDir: options.skillDir,
                    };
                    sendJson(response, 200, payload);
                }
                catch (error) {
                    sendKnownError(response, error, 'Failed to read Managed Skills.');
                }
            },
        }),
        register({
            kind: 'exact',
            path: `${ROUTE_PREFIX}/install`,
            handler: async (request, response) => {
                if (request.method !== 'POST') {
                    response.writeHead(405, { allow: 'POST' });
                    response.end();
                    return;
                }
                try {
                    const body = await readJsonBody(request);
                    if (typeof body.catalogId !== 'string' || !body.catalogId.trim()) {
                        throw new HttpError(400, 'Missing required field "catalogId".', 'INVALID_REQUEST');
                    }
                    const result = await skillStore.install({
                        catalogId: body.catalogId,
                        name: typeof body.name === 'string' ? body.name : undefined,
                        description: typeof body.description === 'string' ? body.description : undefined,
                        source: typeof body.source === 'string' ? body.source : undefined,
                        installs: typeof body.installs === 'number' ? body.installs : undefined,
                        url: typeof body.url === 'string' ? body.url : undefined,
                        overwrite: body.overwrite === true,
                    });
                    sendJson(response, 200, result);
                }
                catch (error) {
                    sendKnownError(response, error, 'Failed to install skill.');
                }
            },
        }),
    ];
    return () => {
        for (const dispose of disposers) {
            dispose();
        }
    };
}
