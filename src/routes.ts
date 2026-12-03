import type { IncomingMessage, ServerResponse } from 'node:http'
import { refuseUnadmitted, sendJson, type HostRequestGate } from './http.ts'
import type { HealthResponse } from './shared/types.ts'
import { SkillsShClient, SkillsShError } from './skills-sh-client.ts'

export const ROUTE_PREFIX = '/dsh-skills-manager'

export interface WebRoute {
  kind: 'exact' | 'prefix'
  path: string
  handler: (request: IncomingMessage, response: ServerResponse) => void | Promise<void>
}

export interface WebServerLike {
  register(route: WebRoute): () => void
}

export interface MountSkillsRoutesOptions {
  webServer: WebServerLike
  skillDir: string
  version: string
  requestGate?: HostRequestGate
  skillsClient?: SkillsShClient
}

function parseQuery(request: IncomingMessage): URLSearchParams {
  try {
    return new URL(request.url ?? '/', 'http://localhost').searchParams
  } catch {
    return new URLSearchParams()
  }
}

/** Register plugin HTTP routes on DSH's webServer and return a single disposer. */
export function mountSkillsRoutes(options: MountSkillsRoutesOptions): () => void {
  const skillsClient = options.skillsClient ?? new SkillsShClient()

  const register = (route: WebRoute): (() => void) =>
    options.webServer.register({
      ...route,
      handler: async (request, response) => {
        if (refuseUnadmitted(request, response, options.requestGate)) return
        await route.handler(request, response)
      },
    })

  const disposers = [
    register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/health`,
      handler: (request, response) => {
        if (request.method !== 'GET') {
          response.writeHead(405, { allow: 'GET' })
          response.end()
          return
        }
        const payload: HealthResponse = {
          ok: true,
          plugin: 'dsh-skills-manager',
          version: options.version,
          skillDir: options.skillDir,
        }
        sendJson(response, 200, payload)
      },
    }),
    register({
      kind: 'exact',
      path: `${ROUTE_PREFIX}/search`,
      handler: async (request, response) => {
        if (request.method !== 'GET') {
          response.writeHead(405, { allow: 'GET' })
          response.end()
          return
        }
        const params = parseQuery(request)
        const query = params.get('q') ?? ''
        const rawLimit = params.get('limit')
        const parsedLimit = rawLimit ? Number.parseInt(rawLimit, 10) : undefined
        const limit = parsedLimit !== undefined && Number.isFinite(parsedLimit) ? parsedLimit : undefined

        try {
          const result = await skillsClient.search(query, { limit })
          sendJson(response, 200, result)
        } catch (error) {
          if (error instanceof SkillsShError) {
            sendJson(response, error.status, { error: error.message, code: error.code })
            return
          }
          sendJson(response, 502, {
            error: error instanceof Error ? error.message : 'Unexpected search failure.',
            code: 'NETWORK_ERROR',
          })
        }
      },
    }),
  ]

  return () => {
    for (const dispose of disposers) {
      dispose()
    }
  }
}
