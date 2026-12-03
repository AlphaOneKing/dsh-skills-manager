import { afterEach, describe, expect, it, vi } from 'vitest'
import { EventEmitter } from 'node:events'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { mkdtemp, mkdir, readFile, rm, stat, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { PathSafetyError } from '../src/path-safety.ts'
import { mountSkillsRoutes, type WebRoute, type WebServerLike } from '../src/routes.ts'
import { SkillStore } from '../src/skill-store.ts'
import { SkillsShClient } from '../src/skills-sh-client.ts'

const tempDirs: string[] = []

async function makeTempSandbox() {
  const root = await mkdtemp(join(tmpdir(), 'dsh-skills-s4-'))
  tempDirs.push(root)
  const skillDir = join(root, 'dsh-home', 'skills')
  const outsideDir = join(root, 'outside')
  await mkdir(skillDir, { recursive: true })
  await mkdir(outsideDir, { recursive: true })
  return { root, skillDir, outsideDir }
}

function fakePostReq(url: string, body: unknown): IncomingMessage {
  const emitter = new EventEmitter() as IncomingMessage & {
    [Symbol.asyncIterator]: () => AsyncGenerator<Buffer>
  }
  emitter.method = 'POST'
  emitter.url = url
  emitter.headers = { host: '127.0.0.1:3000', 'content-type': 'application/json' }
  const raw = Buffer.from(JSON.stringify(body), 'utf8')
  emitter[Symbol.asyncIterator] = async function* () {
    yield raw
  }
  return emitter
}

function fakeRes() {
  let code = 200
  const chunks: string[] = []
  const res = {
    writeHead(status: number) {
      code = status
      return res
    },
    end(chunk?: string | Buffer) {
      if (chunk !== undefined) chunks.push(typeof chunk === 'string' ? chunk : chunk.toString('utf8'))
      return res
    },
  } as unknown as ServerResponse
  return { res, statusCode: () => code, json: () => JSON.parse(chunks.join('')) }
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    await rm(tempDirs.pop()!, { recursive: true, force: true })
  }
})

describe('Slice 4: Update check, atomic update with rollback, and safe uninstall', () => {
  it('classifies up-to-date, update-available, source-unavailable, and check-failed across Managed Skills', async () => {
    const { skillDir } = await makeTempSandbox()
    const snapshots = new Map<string, () => Response | Promise<Response>>([
      [
        'acme/repo/same-skill',
        () =>
          new Response(
            JSON.stringify({
              hash: 'hash-same-v1',
              files: [{ path: 'SKILL.md', contents: '---\nname: same-skill\ndescription: same\n---\n' }],
            }),
            { status: 200, headers: { 'content-type': 'application/json' } },
          ),
      ],
      [
        'acme/repo/outdated-skill',
        () =>
          new Response(
            JSON.stringify({
              hash: 'hash-outdated-v1',
              files: [{ path: 'SKILL.md', contents: '---\nname: outdated-skill\ndescription: v1\n---\n# v1\n' }],
            }),
            { status: 200, headers: { 'content-type': 'application/json' } },
          ),
      ],
      [
        'acme/repo/deleted-skill',
        () =>
          new Response(
            JSON.stringify({
              hash: 'hash-del-v1',
              files: [{ path: 'SKILL.md', contents: '---\nname: deleted-skill\ndescription: soon gone\n---\n' }],
            }),
            { status: 200, headers: { 'content-type': 'application/json' } },
          ),
      ],
      [
        'acme/repo/flaky-skill',
        () =>
          new Response(
            JSON.stringify({
              hash: 'hash-flaky-v1',
              files: [{ path: 'SKILL.md', contents: '---\nname: flaky-skill\ndescription: flaky\n---\n' }],
            }),
            { status: 200, headers: { 'content-type': 'application/json' } },
          ),
      ],
    ])

    const fetchMock = vi.fn(async (input: string | URL) => {
      const id = String(input).replace('https://www.skills.sh/api/download/', '')
      const responder = snapshots.get(id)
      if (!responder) throw new Error(`Unexpected URL ${String(input)}`)
      return responder()
    })

    const store = new SkillStore({
      skillDir,
      skillsClient: new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch }),
    })

    for (const name of ['same-skill', 'outdated-skill', 'deleted-skill', 'flaky-skill']) {
      await store.install({ catalogId: `acme/repo/${name}`, name })
    }

    // Mutate upstream states before checking updates
    snapshots.set('acme/repo/outdated-skill', () =>
      new Response(
        JSON.stringify({
          hash: 'hash-outdated-v2',
          files: [{ path: 'SKILL.md', contents: '---\nname: outdated-skill\ndescription: v2\n---\n# v2\n' }],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )
    snapshots.set('acme/repo/deleted-skill', () => new Response('Not Found', { status: 404 }))
    snapshots.set('acme/repo/flaky-skill', () => Promise.reject(new TypeError('network down')))

    const checks = await store.checkUpdates()
    const byName = new Map(checks.map((c) => [c.localSkillName, c]))

    expect(byName.get('same-skill')?.status).toBe('up-to-date')
    expect(byName.get('outdated-skill')).toMatchObject({
      status: 'update-available',
      installedHash: 'hash-outdated-v1',
      remoteHash: 'hash-outdated-v2',
    })
    expect(byName.get('deleted-skill')?.status).toBe('source-unavailable')
    expect(byName.get('flaky-skill')?.status).toBe('check-failed')
  })

  it('updates atomically and rolls back intact previous files if update fails mid-commit', async () => {
    const { skillDir } = await makeTempSandbox()
    let remoteHash = 'hash-v1'
    let remoteFiles = [
      { path: 'SKILL.md', contents: '---\nname: rolling-skill\ndescription: v1\n---\n# v1\n' },
      { path: 'legacy.md', contents: 'old file' },
    ]

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ hash: remoteHash, files: remoteFiles }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )

    class FaultyManifestStore extends SkillStore {
      failNextManifestWrite = false
      protected override async writeManifest(manifest: Parameters<SkillStore['writeManifest']>[0]): Promise<void> {
        if (this.failNextManifestWrite) {
          this.failNextManifestWrite = false
          throw new Error('simulated disk full on manifest write')
        }
        return super.writeManifest(manifest)
      }
    }

    const store = new FaultyManifestStore({
      skillDir,
      skillsClient: new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch }),
    })

    await store.install({ catalogId: 'acme/repo/rolling-skill', name: 'rolling-skill' })

    // Simulate update failure during manifest commit -> must roll back v1 files intact
    remoteHash = 'hash-v2'
    remoteFiles = [{ path: 'SKILL.md', contents: '---\nname: rolling-skill\ndescription: v2\n---\n# v2\n' }]
    store.failNextManifestWrite = true

    await expect(store.update('rolling-skill')).rejects.toThrow(/simulated disk full/i)
    expect(await readFile(join(skillDir, 'rolling-skill', 'SKILL.md'), 'utf8')).toContain('# v1')
    expect(await readFile(join(skillDir, 'rolling-skill', 'legacy.md'), 'utf8')).toBe('old file')
    expect((await store.listManaged())[0]?.installedHash).toBe('hash-v1')

    // Subsequent clean update succeeds and removes legacy.md cleanly
    const updated = await store.update('rolling-skill')
    expect(updated.updated).toBe(true)
    expect(updated.previousHash).toBe('hash-v1')
    expect(updated.nextHash).toBe('hash-v2')
    expect(await readFile(join(skillDir, 'rolling-skill', 'SKILL.md'), 'utf8')).toContain('# v2')
    await expect(stat(join(skillDir, 'rolling-skill', 'legacy.md'))).rejects.toThrow()
  })

  it('uninstalls Managed Skills safely and blocks traversal, reserved dirs, unmanaged dirs, and symlink escapes', async () => {
    const { skillDir, outsideDir } = await makeTempSandbox()
    const fetchMock = vi.fn(async (input: string | URL) => {
      const name = String(input).split('/').at(-1)!
      return new Response(
        JSON.stringify({
          hash: 'h1',
          files: [{ path: 'SKILL.md', contents: `---\nname: ${name}\ndescription: ok\n---\n` }],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      )
    })

    const store = new SkillStore({
      skillDir,
      skillsClient: new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch }),
    })

    // Install two skills
    await store.install({ catalogId: 'acme/repo/clean-skill', name: 'clean-skill' })
    await store.install({ catalogId: 'acme/repo/swapped-skill', name: 'swapped-skill' })

    // Create unmanaged directory inside skillDir
    const unmanagedDir = join(skillDir, 'manual-skill')
    await mkdir(unmanagedDir, { recursive: true })
    await writeFile(join(unmanagedDir, 'SKILL.md'), '---\nname: manual-skill\ndescription: manual\n---\n', 'utf8')

    // Valid uninstall removes directory and manifest entry
    const res = await store.uninstall('clean-skill')
    expect(res).toEqual({ removed: true, localSkillName: 'clean-skill' })
    await expect(stat(join(skillDir, 'clean-skill'))).rejects.toThrow()
    expect((await store.listManaged()).map((s) => s.localSkillName)).toEqual(['swapped-skill'])

    // Reject reserved / traversal names
    await expect(store.uninstall('.skills-manager')).rejects.toThrow(PathSafetyError)
    await expect(store.uninstall('../outside')).rejects.toThrow(PathSafetyError)

    // Reject unmanaged skill directory without deleting it
    await expect(store.uninstall('manual-skill')).rejects.toMatchObject({ code: 'NOT_FOUND', status: 404 })
    expect(await readFile(join(unmanagedDir, 'SKILL.md'), 'utf8')).toContain('manual')

    // Replace managed folder with symlink pointing outside -> must refuse deletion & keep outside intact
    await writeFile(join(outsideDir, 'precious.txt'), 'safe', 'utf8')
    await rm(join(skillDir, 'swapped-skill'), { recursive: true, force: true })
    await symlink(outsideDir, join(skillDir, 'swapped-skill'))

    await expect(store.uninstall('swapped-skill')).rejects.toThrow(PathSafetyError)
    expect(await readFile(join(outsideDir, 'precious.txt'), 'utf8')).toBe('safe')
  })

  it('enforces confirmed=true on POST /update and POST /uninstall routes', async () => {
    const { skillDir } = await makeTempSandbox()
    const routes = new Map<string, WebRoute>()
    const webServer: WebServerLike = {
      register(route) {
        routes.set(route.path, route)
        return () => routes.delete(route.path)
      },
    }
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          hash: 'h1',
          files: [{ path: 'SKILL.md', contents: '---\nname: demo-skill\ndescription: demo\n---\n' }],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )
    const skillsClient = new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch })
    const skillStore = new SkillStore({ skillDir, skillsClient })
    await skillStore.install({ catalogId: 'acme/repo/demo-skill', name: 'demo-skill' })

    mountSkillsRoutes({ webServer, skillDir, version: '0.1.0', skillsClient, skillStore })

    const unconfirmedUpdate = fakeRes()
    await routes.get('/dsh-skills-manager/update')!.handler(
      fakePostReq('/dsh-skills-manager/update', { localSkillName: 'demo-skill', confirmed: false }),
      unconfirmedUpdate.res,
    )
    expect(unconfirmedUpdate.statusCode()).toBe(400)
    expect(unconfirmedUpdate.json().code).toBe('CONFIRMATION_REQUIRED')

    const unconfirmedUninstall = fakeRes()
    await routes.get('/dsh-skills-manager/uninstall')!.handler(
      fakePostReq('/dsh-skills-manager/uninstall', { localSkillName: 'demo-skill' }),
      unconfirmedUninstall.res,
    )
    expect(unconfirmedUninstall.statusCode()).toBe(400)
    expect(unconfirmedUninstall.json().code).toBe('CONFIRMATION_REQUIRED')

    const checkRes = fakeRes()
    await routes.get('/dsh-skills-manager/check-updates')!.handler(
      fakePostReq('/dsh-skills-manager/check-updates', {}),
      checkRes.res,
    )
    expect(checkRes.statusCode()).toBe(200)
    expect(checkRes.json().results[0].status).toBe('up-to-date')
  })
})
