import type { IncomingMessage, ServerResponse } from 'node:http'
import { refuseUnadmitted, sendJson, type HostRequestGate } from './http.ts'
import type { HealthResponse } from './shared/types.ts'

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
}

/** Register plugin HTTP routes on DSH's webServer and return a single disposer. */
export function mountSkillsRoutes(options: MountSkillsRoutesOptions): () => void {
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
  ]

  return () => {
    for (const dispose of disposers) {
      dispose()
    }
  }
}
