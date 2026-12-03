import { refuseUnadmitted, sendJson } from "./http.js";
export const ROUTE_PREFIX = '/dsh-skills-manager';
/** Register plugin HTTP routes on DSH's webServer and return a single disposer. */
export function mountSkillsRoutes(options) {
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
    ];
    return () => {
        for (const dispose of disposers) {
            dispose();
        }
    };
}
