import type { IncomingMessage, ServerResponse } from 'node:http'

export type HostRequestGate = (request: IncomingMessage) => number | undefined

const MAX_JSON_BODY_BYTES = 256 * 1024

export function sendJson(response: ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  })
  response.end(body)
}

export async function readJsonBody<T = Record<string, unknown>>(request: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = []
  let total = 0
  for await (const chunk of request) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : (chunk as Buffer)
    total += buf.byteLength
    if (total > MAX_JSON_BODY_BYTES) {
      throw new HttpError(413, 'Request body is too large', 'BODY_TOO_LARGE')
    }
    chunks.push(buf)
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) return {} as T
  try {
    return JSON.parse(raw) as T
  } catch {
    throw new HttpError(400, 'Invalid JSON body', 'INVALID_JSON')
  }
}

export class HttpError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, message: string, code = 'HTTP_ERROR') {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
  }
}

export function admissionFacts(request: IncomingMessage): {
  method: string
  headers: IncomingMessage['headers']
  socket: IncomingMessage['socket']
  url: string
} {
  const host = request.headers.host ?? 'localhost'
  const encrypted = (request.socket as { encrypted?: boolean } | undefined)?.encrypted === true
  const scheme = encrypted ? 'https' : 'http'
  let url: string
  try {
    url = new URL(request.url ?? '/', `${scheme}://${host}`).href
  } catch {
    url = `${scheme}://localhost/`
  }
  return {
    method: request.method ?? 'GET',
    headers: request.headers,
    socket: request.socket,
    url,
  }
}

export function refuseUnadmitted(
  request: IncomingMessage,
  response: ServerResponse,
  gate: HostRequestGate | undefined,
): boolean {
  if (gate === undefined) return false
  let status: number | undefined
  try {
    status = gate(request)
  } catch {
    status = 403
  }
  if (status === undefined) return false
  sendJson(response, status, {
    error:
      status === 401
        ? 'DSH authentication is required. Please reopen the URL printed by dsh web.'
        : 'Request origin was refused by the DSH host admission policy.',
    code: status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
  })
  return true
}
