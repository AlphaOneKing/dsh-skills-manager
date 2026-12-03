import type { IncomingMessage, ServerResponse } from 'node:http';
export type HostRequestGate = (request: IncomingMessage) => number | undefined;
export declare function sendJson(response: ServerResponse, status: number, payload: unknown): void;
export declare function readJsonBody<T = Record<string, unknown>>(request: IncomingMessage): Promise<T>;
export declare class HttpError extends Error {
    readonly status: number;
    readonly code: string;
    constructor(status: number, message: string, code?: string);
}
export declare function admissionFacts(request: IncomingMessage): {
    method: string;
    headers: IncomingMessage['headers'];
    socket: IncomingMessage['socket'];
    url: string;
};
export declare function refuseUnadmitted(request: IncomingMessage, response: ServerResponse, gate: HostRequestGate | undefined): boolean;
