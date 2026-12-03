import { describe, expect, it, vi } from 'vitest'
import { EventEmitter } from 'node:events'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { SkillsShClient, SkillsShError, extractDescriptionFromHtml } from '../src/skills-sh-client.ts'
import { mountSkillsRoutes, type WebRoute, type WebServerLike } from '../src/routes.ts'

function fakeReq(url: string, method = 'GET'): IncomingMessage {
  const emitter = new EventEmitter() as IncomingMessage
  emitter.method = method
  emitter.url = url
  emitter.headers = { host: '127.0.0.1:3000' }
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

describe('Slice 2: Skills.sh search and description enrichment', () => {
  it('extracts description from Schema.org JSON-LD and falls back to meta description', () => {
    const htmlWithLd = `<html><head><script type="application/ld+json">{"@type":"SoftwareApplication","name":"react","description":"React &amp; Next.js perf guide"}</script></head></html>`
    expect(extractDescriptionFromHtml(htmlWithLd)).toBe('React & Next.js perf guide')

    const htmlWithMeta = `<html><head><meta name="description" content="Helpful &quot;skill&quot; description"/></head></html>`
    expect(extractDescriptionFromHtml(htmlWithMeta)).toBe('Helpful "skill" description')

    expect(extractDescriptionFromHtml('<html><head></head><body>no desc</body></html>')).toBe('')
  })

  it('searches https://www.skills.sh/api/search, enriches descriptions with caching, and flags 404 sources', async () => {
    const requestedUrls: string[] = []
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input)
      requestedUrls.push(url)
      if (url.startsWith('https://www.skills.sh/api/search?')) {
        return new Response(
          JSON.stringify({
            query: 'react',
            skills: [
              {
                id: 'vercel-labs/agent-skills/vercel-react-best-practices',
                source: 'vercel-labs/agent-skills',
                skillId: 'vercel-react-best-practices',
                name: 'vercel-react-best-practices',
                installs: 951544,
              },
              {
                id: 'open.feishu.cn/lark-event',
                source: 'open.feishu.cn',
                skillId: 'lark-event',
                name: 'lark-event',
                installs: 120,
              },
            ],
            count: 2,
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        )
      }
      if (url === 'https://www.skills.sh/vercel-labs/agent-skills/vercel-react-best-practices') {
        return new Response(
          `<script type="application/ld+json">{"@type":"SoftwareApplication","description":"React performance rules from Vercel"}</script>`,
          { status: 200, headers: { 'content-type': 'text/html' } },
        )
      }
      if (url === 'https://www.skills.sh/open.feishu.cn/lark-event') {
        return new Response('Not Found', { status: 404, headers: { 'content-type': 'text/html' } })
      }
      throw new Error(`Unexpected URL: ${url}`)
    })

    const client = new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch })
    const result = await client.search('react', { limit: 10 })

    expect(result.query).toBe('react')
    expect(result.skills).toHaveLength(2)
    expect(result.skills[0]).toEqual({
      catalogId: 'vercel-labs/agent-skills/vercel-react-best-practices',
      name: 'vercel-react-best-practices',
      description: 'React performance rules from Vercel',
      source: 'vercel-labs/agent-skills',
      installs: 951544,
      url: 'https://www.skills.sh/vercel-labs/agent-skills/vercel-react-best-practices',
      sourceAvailability: 'available',
    })
    expect(result.skills[1]?.sourceAvailability).toBe('unavailable')
    expect(requestedUrls.every((u) => u.startsWith('https://www.skills.sh/'))).toBe(true)

    // Second search uses cached detail description without re-fetching detail HTML
    await client.search('react', { limit: 10 })
    const detailHits = requestedUrls.filter((u) => u.endsWith('/vercel-react-best-practices'))
    expect(detailHits).toHaveLength(1)
  })

  it('rejects queries shorter than 2 characters and maps network failures cleanly', async () => {
    const client = new SkillsShClient({
      fetch: vi.fn().mockRejectedValue(new TypeError('fetch failed')) as unknown as typeof fetch,
    })

    await expect(client.search('a')).rejects.toMatchObject({
      code: 'QUERY_TOO_SHORT',
      status: 400,
    })
    await expect(client.search('react')).rejects.toBeInstanceOf(SkillsShError)
    await expect(client.search('react')).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      status: 502,
    })
  })

  it('exposes GET /dsh-skills-manager/search with validation, empty result, and error status mapping', async () => {
    const routes = new Map<string, WebRoute>()
    const webServer: WebServerLike = {
      register(route) {
        routes.set(route.path, route)
        return () => routes.delete(route.path)
      },
    }

    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ query: 'zzz-nothing', skills: [], count: 0 }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )
    const client = new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch })
    mountSkillsRoutes({ webServer, skillDir: '/tmp/skills', version: '0.1.0', skillsClient: client })

    const searchRoute = routes.get('/dsh-skills-manager/search')!
    expect(searchRoute).toBeDefined()

    const shortRes = fakeRes()
    await searchRoute.handler(fakeReq('/dsh-skills-manager/search?q=x'), shortRes.res)
    expect(shortRes.statusCode()).toBe(400)
    expect(shortRes.json().code).toBe('QUERY_TOO_SHORT')

    const emptyRes = fakeRes()
    await searchRoute.handler(fakeReq('/dsh-skills-manager/search?q=zzz-nothing'), emptyRes.res)
    expect(emptyRes.statusCode()).toBe(200)
    expect(emptyRes.json()).toEqual({ query: 'zzz-nothing', skills: [], count: 0 })
  })
})
