import type { IncomingMessage, ServerResponse } from 'node:http';
import { type HostRequestGate } from './http.ts';
import { SkillStore } from './skill-store.ts';
import { SkillsShClient } from './skills-sh-client.ts';
export declare const ROUTE_PREFIX = "/dsh-skills-manager";
export interface WebRoute {
    kind: 'exact' | 'prefix';
    path: string;
    handler: (request: IncomingMessage, response: ServerResponse) => void | Promise<void>;
}
export interface WebServerLike {
    register(route: WebRoute): () => void;
}
export interface MountSkillsRoutesOptions {
    webServer: WebServerLike;
    skillDir: string;
    version: string;
    requestGate?: HostRequestGate;
    skillsClient?: SkillsShClient;
    skillStore?: SkillStore;
}
/** Register plugin HTTP routes on DSH's webServer and return a single disposer. */
export declare function mountSkillsRoutes(options: MountSkillsRoutesOptions): () => void;
