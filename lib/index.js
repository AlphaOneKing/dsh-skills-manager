import { readFileSync } from 'node:fs';
import { admissionFacts } from "./http.js";
import { resolveSkillDirectory } from "./paths.js";
import { mountSkillsRoutes } from "./routes.js";
export const name = 'dsh-skills-manager';
function readPackageVersion() {
    try {
        const pkgUrl = new URL('../package.json', import.meta.url);
        const parsed = JSON.parse(readFileSync(pkgUrl, 'utf8'));
        return typeof parsed.version === 'string' ? parsed.version : '0.1.0';
    }
    catch {
        return '0.1.0';
    }
}
function resolveHostRequestGate(ctx) {
    const host = ctx;
    const connection = host.get?.('connection');
    if (!connection)
        return undefined;
    if (typeof connection.requestRejection === 'function') {
        return (request) => connection.requestRejection?.(request);
    }
    if (typeof connection.admit === 'function') {
        return (request) => {
            const result = connection.admit?.(admissionFacts(request));
            if (typeof result === 'number')
                return result;
            return result?.status;
        };
    }
    return undefined;
}
export function apply(ctx, config = {}) {
    const version = readPackageVersion();
    const skillDir = resolveSkillDirectory({ dshHome: config.dshHome });
    ctx.inject(['webServer'], (child) => {
        const webServer = child.webServer;
        if (!webServer || typeof webServer.register !== 'function')
            return;
        const requestGate = resolveHostRequestGate(child);
        child.effect(() => mountSkillsRoutes({
            webServer,
            skillDir,
            version,
            requestGate,
        }), 'dsh-skills-manager: http routes');
    });
}
