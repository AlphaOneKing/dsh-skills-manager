import { refuseUnadmitted, sendJson } from "./http.js";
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
/** Register plugin HTTP routes on DSH's webServer and return a single disposer. */
export function mountSkillsRoutes(options) {
    const skillsClient = options.skillsClient ?? new SkillsShClient();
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
                    if (error instanceof SkillsShError) {
                        sendJson(response, error.status, { error: error.message, code: error.code });
                        return;
                    }
                    sendJson(response, 502, {
                        error: error instanceof Error ? error.message : 'Unexpected search failure.',
                        code: 'NETWORK_ERROR',
                    });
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
