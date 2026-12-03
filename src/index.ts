import { readFileSync } from 'node:fs'
import type { Context } from '@deepseek-ai/cordis'
import { admissionFacts, type HostRequestGate } from './http.ts'
import { resolveSkillDirectory } from './paths.ts'
import { mountSkillsRoutes, type WebServerLike } from './routes.ts'

export const name = 'dsh-skills-manager'

export interface Config {
  dshHome?: string
}

interface HostConnectionService {
  requestRejection?: (request: unknown) => number | undefined
  admit?: (facts: ReturnType<typeof admissionFacts>) => { status?: number } | number | undefined
}

function readPackageVersion(): string {
  try {
    const pkgUrl = new URL('../package.json', import.meta.url)
    const parsed = JSON.parse(readFileSync(pkgUrl, 'utf8')) as { version?: unknown }
    return typeof parsed.version === 'string' ? parsed.version : '0.1.0'
  } catch {
    return '0.1.0'
  }
}

function resolveHostRequestGate(ctx: Context): HostRequestGate | undefined {
  const host = ctx as unknown as { get?: (service: string) => unknown }
  const connection = host.get?.('connection') as HostConnectionService | undefined
  if (!connection) return undefined
  if (typeof connection.requestRejection === 'function') {
    return (request) => connection.requestRejection?.(request)
  }
  if (typeof connection.admit === 'function') {
    return (request) => {
      const result = connection.admit?.(admissionFacts(request))
      if (typeof result === 'number') return result
      return result?.status
    }
  }
  return undefined
}

export function apply(ctx: Context, config: Config = {}): void {
  const version = readPackageVersion()
  const skillDir = resolveSkillDirectory({ dshHome: config.dshHome })

  ctx.inject(['webServer' as never], (child) => {
    const webServer = (child as unknown as { webServer?: WebServerLike }).webServer
    if (!webServer || typeof webServer.register !== 'function') return
    const requestGate = resolveHostRequestGate(child)
    child.effect(
      () =>
        mountSkillsRoutes({
          webServer,
          skillDir,
          version,
          requestGate,
        }),
      'dsh-skills-manager: http routes',
    )
  })
}
