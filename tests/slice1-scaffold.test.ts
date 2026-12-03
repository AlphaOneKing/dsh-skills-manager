import { describe, expect, it, vi } from 'vitest'
import { EventEmitter } from 'node:events'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { resolveSkillDirectory, resolveStateDirectory } from '../src/paths.ts'
import { mountSkillsRoutes, type WebRoute, type WebServerLike } from '../src/routes.ts'

function createFakeReq(options: {
  method?: string
  url?: string
  headers?: Record<string, string>
}): IncomingMessage {
  const emitter = new EventEmitter() as IncomingMessage
  emitter.method = options.method ?? 'GET'
  emitter.url = options.url ?? '/'
  emitter.headers = options.headers ?? { host: '127.0.0.1:3000' }
  return emitter
}

function createFakeRes(): {
  res: ServerResponse
  statusCode: () => number
  headers: () => Record<string, string | number | readonly string[]>
  body: () => string
} {
  let code = 200
  let hdrs: Record<string, string | number | readonly string[]> = {}
  const chunks: string[] = []
  const res = {
    writeHead(status: number, h?: Record<string, string | number | readonly string[]>) {
      code = status
      if (h) hdrs = { ...hdrs, ...h }
      return res
    },
    end(chunk?: string | Buffer) {
      if (chunk !== undefined) chunks.push(typeof chunk === 'string' ? chunk : chunk.toString('utf8'))
      return res
    },
  } as unknown as ServerResponse
  return {
    res,
    statusCode: () => code,
    headers: () => hdrs,
    body: () => chunks.join(''),
  }
}

describe('Slice 1: paths and host routes', () => {
  it('resolves Skill Directory from override, DSH_HOME, or ~/.dsh/skills', () => {
    expect(resolveSkillDirectory({ dshHome: '/tmp/custom-dsh' })).toBe(resolve('/tmp/custom-dsh', 'skills'))
    expect(resolveSkillDirectory({ env: { DSH_HOME: '/tmp/env-dsh' } })).toBe(resolve('/tmp/env-dsh', 'skills'))
    expect(resolveSkillDirectory({ env: {} })).toBe(join(homedir(), '.dsh', 'skills'))
    expect(resolveStateDirectory('/tmp/env-dsh/skills')).toBe(resolve('/tmp/env-dsh/skills', '.skills-manager'))
  })

  it('mounts GET /dsh-skills-manager/health and disposes cleanly', async () => {
    const routes = new Map<string, WebRoute>()
    const disposed: string[] = []
    const webServer: WebServerLike = {
      register(route) {
        routes.set(route.path, route)
        return () => {
          routes.delete(route.path)
          disposed.push(route.path)
        }
      },
    }

    const dispose = mountSkillsRoutes({
      webServer,
      skillDir: '/tmp/test-dsh/skills',
      version: '0.1.0',
    })

    const health = routes.get('/dsh-skills-manager/health')
    expect(health).toBeDefined()

    const okRes = createFakeRes()
    await health!.handler(createFakeReq({ method: 'GET', url: '/dsh-skills-manager/health' }), okRes.res)
    expect(okRes.statusCode()).toBe(200)
    expect(JSON.parse(okRes.body())).toEqual({
      ok: true,
      plugin: 'dsh-skills-manager',
      version: '0.1.0',
      skillDir: '/tmp/test-dsh/skills',
    })

    const badMethodRes = createFakeRes()
    await health!.handler(createFakeReq({ method: 'POST', url: '/dsh-skills-manager/health' }), badMethodRes.res)
    expect(badMethodRes.statusCode()).toBe(405)

    dispose()
    expect(routes.size).toBe(0)
    expect(disposed).toContain('/dsh-skills-manager/health')
  })

  it('enforces host admission gate when provided', async () => {
    const routes = new Map<string, WebRoute>()
    const webServer: WebServerLike = {
      register(route) {
        routes.set(route.path, route)
        return () => routes.delete(route.path)
      },
    }

    const gate = vi.fn().mockReturnValue(401)
    mountSkillsRoutes({
      webServer,
      skillDir: '/tmp/test-dsh/skills',
      version: '0.1.0',
      requestGate: gate,
    })

    const res = createFakeRes()
    await routes.get('/dsh-skills-manager/health')!.handler(
      createFakeReq({ method: 'GET', url: '/dsh-skills-manager/health' }),
      res.res,
    )
    expect(gate).toHaveBeenCalledTimes(1)
    expect(res.statusCode()).toBe(401)
    expect(JSON.parse(res.body()).error).toBeTruthy()
  })
})
