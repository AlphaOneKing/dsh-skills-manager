import { afterEach, describe, expect, it, vi } from 'vitest'
import { mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  PathSafetyError,
  assertRealPathConfined,
  assertSafeRelativeSnapshotPath,
  assertValidLocalSkillName,
  toLocalSkillName,
} from '../src/path-safety.ts'
import { normalizeSkillMarkdownForDsh, validateSkillMdForDsh } from '../src/frontmatter.ts'
import { SkillsShClient } from '../src/skills-sh-client.ts'
import { SkillStore, SkillStoreError } from '../src/skill-store.ts'

const tempDirs: string[] = []

async function makeTempSandbox(): Promise<{ root: string; skillDir: string; outsideDir: string }> {
  const root = await mkdtemp(join(tmpdir(), 'dsh-skills-s3-'))
  tempDirs.push(root)
  const skillDir = join(root, 'dsh-home', 'skills')
  const outsideDir = join(root, 'outside')
  await mkdir(skillDir, { recursive: true })
  await mkdir(outsideDir, { recursive: true })
  return { root, skillDir, outsideDir }
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!
    await rm(dir, { recursive: true, force: true })
  }
})

describe('Slice 3: Path safety & frontmatter normalization', () => {
  it('rejects path traversal, absolute paths, backslashes, null bytes, and reserved names', () => {
    expect(() => assertSafeRelativeSnapshotPath('../escape.md')).toThrow(PathSafetyError)
    expect(() => assertSafeRelativeSnapshotPath('rules/../../outside.md')).toThrow(PathSafetyError)
    expect(() => assertSafeRelativeSnapshotPath('/etc/passwd')).toThrow(PathSafetyError)
    expect(() => assertSafeRelativeSnapshotPath('C:/windows/system32')).toThrow(PathSafetyError)
    expect(() => assertSafeRelativeSnapshotPath('sub\\evil.md')).toThrow(PathSafetyError)
    expect(() => assertSafeRelativeSnapshotPath('SKILL.md\0.txt')).toThrow(PathSafetyError)
    expect(assertSafeRelativeSnapshotPath('rules/async-parallel.md')).toBe('rules/async-parallel.md')

    expect(() => assertValidLocalSkillName('.skills-manager')).toThrow(PathSafetyError)
    expect(() => assertValidLocalSkillName('..')).toThrow(PathSafetyError)
    expect(() => assertValidLocalSkillName('Bad_Name')).toThrow(PathSafetyError)
    expect(toLocalSkillName('My_Cool Skill!')).toBe('my-cool-skill')
  })

  it('rejects symlinks resolving outside the Skill Directory', async () => {
    const { skillDir, outsideDir } = await makeTempSandbox()
    const symlinkTarget = join(skillDir, 'evil-skill')
    await symlink(outsideDir, symlinkTarget)

    await expect(assertRealPathConfined(skillDir, symlinkTarget)).rejects.toThrow(PathSafetyError)
    await expect(assertRealPathConfined(skillDir, join(symlinkTarget, 'SKILL.md'))).rejects.toThrow(PathSafetyError)
  })

  it('normalizes invalid upstream SKILL.md frontmatter so DSH always discovers it', () => {
    const raw = `---\nname: React_Best_Practices\nlicense: MIT\n---\n# Guide\nUse memo carefully.\n`
    expect(validateSkillMdForDsh(raw).valid).toBe(false)

    const normalized = normalizeSkillMarkdownForDsh(raw, {
      localSkillName: 'react-best-practices',
      fallbackDescription: 'React performance rules from Skills.sh',
      catalogId: 'vercel-labs/agent-skills/react-best-practices',
    })
    expect(normalized.changed).toBe(true)
    const check = validateSkillMdForDsh(normalized.content)
    expect(check).toEqual({
      valid: true,
      name: 'react-best-practices',
      description: 'React performance rules from Skills.sh',
    })
    expect(normalized.content).toContain('# Guide')
    expect(normalized.content).toContain('license: MIT')
  })
})

describe('Slice 3: SkillStore install, confinement, duplicate handling, and listing', () => {
  it('installs a Snapshot strictly inside Skill Directory, persists manifest, and lists Managed Skills', async () => {
    const { root, skillDir } = await makeTempSandbox()
    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input)
      if (url === 'https://www.skills.sh/api/download/vercel-labs/agent-skills/react-rules') {
        return new Response(
          JSON.stringify({
            hash: 'abc123upstreamhash456',
            files: [
              { path: 'SKILL.md', contents: '---\nname: React_Rules\n---\n# React Rules\n' },
              { path: 'rules/hooks.md', contents: '# Hooks\n' },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        )
      }
      throw new Error(`Unexpected URL: ${url}`)
    })

    const client = new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch })
    const store = new SkillStore({ skillDir, skillsClient: client })

    const installed = await store.install({
      catalogId: 'vercel-labs/agent-skills/react-rules',
      name: 'React_Rules',
      description: 'React rules from Vercel',
      source: 'vercel-labs/agent-skills',
      installs: 12000,
    })

    expect(installed.overwritten).toBe(false)
    expect(installed.frontmatterNormalized).toBe(true)
    expect(installed.skill.localSkillName).toBe('react-rules')
    expect(installed.skill.installedHash).toBe('abc123upstreamhash456')

    // Skill files are written inside skillDir and discoverable by DSH
    const skillMd = await readFile(join(skillDir, 'react-rules', 'SKILL.md'), 'utf8')
    expect(validateSkillMdForDsh(skillMd).valid).toBe(true)
    expect(await readFile(join(skillDir, 'react-rules', 'rules', 'hooks.md'), 'utf8')).toBe('# Hooks\n')

    // Zero writes leaked into parent of skillDir (only 'skills' dir exists inside dsh-home)
    expect(await readdir(join(root, 'dsh-home'))).toEqual(['skills'])

    // Managed list surfaces the installed skill with DSH discovery readiness
    const managed = await store.listManaged()
    expect(managed).toHaveLength(1)
    expect(managed[0]).toMatchObject({
      catalogId: 'vercel-labs/agent-skills/react-rules',
      localSkillName: 'react-rules',
      installedHash: 'abc123upstreamhash456',
      discoverableByDsh: true,
    })
  })

  it('blocks duplicate install until overwrite=true, and rejects malicious snapshot paths or symlink targets', async () => {
    const { skillDir, outsideDir } = await makeTempSandbox()
    let snapshotFiles = [
      { path: 'SKILL.md', contents: '---\nname: alpha-skill\ndescription: v1\n---\n# v1\n' },
    ]
    let snapshotHash = 'hash-v1'

    const fetchMock = vi.fn(async (input: string | URL) => {
      const url = String(input)
      if (url === 'https://www.skills.sh/api/download/acme/repo/alpha-skill') {
        return new Response(JSON.stringify({ hash: snapshotHash, files: snapshotFiles }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        })
      }
      if (url === 'https://www.skills.sh/api/download/acme/repo/evil-path') {
        return new Response(
          JSON.stringify({
            hash: 'evil-hash',
            files: [
              { path: 'SKILL.md', contents: '---\nname: evil-path\ndescription: bad\n---\n' },
              { path: '../../escaped.txt', contents: 'pwned' },
            ],
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        )
      }
      if (url === 'https://www.skills.sh/api/download/acme/repo/missing-source') {
        return new Response('<html>404</html>', { status: 404, headers: { 'content-type': 'text/html' } })
      }
      throw new Error(`Unexpected URL: ${url}`)
    })

    const store = new SkillStore({
      skillDir,
      skillsClient: new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch }),
    })

    // First install succeeds
    await store.install({ catalogId: 'acme/repo/alpha-skill', name: 'alpha-skill' })

    // Duplicate without overwrite throws 409 ALREADY_INSTALLED without touching v1
    await expect(store.install({ catalogId: 'acme/repo/alpha-skill', name: 'alpha-skill' })).rejects.toMatchObject({
      code: 'ALREADY_INSTALLED',
      status: 409,
    })

    // Overwrite succeeds with v2
    snapshotFiles = [{ path: 'SKILL.md', contents: '---\nname: alpha-skill\ndescription: v2\n---\n# v2\n' }]
    snapshotHash = 'hash-v2'
    const overwritten = await store.install({
      catalogId: 'acme/repo/alpha-skill',
      name: 'alpha-skill',
      overwrite: true,
    })
    expect(overwritten.overwritten).toBe(true)
    expect(overwritten.skill.installedHash).toBe('hash-v2')
    expect(await readFile(join(skillDir, 'alpha-skill', 'SKILL.md'), 'utf8')).toContain('# v2')

    // Traversal attack fails cleanly with zero writes outside skillDir
    await expect(store.install({ catalogId: 'acme/repo/evil-path', name: 'evil-path' })).rejects.toThrow(
      PathSafetyError,
    )
    expect(await readdir(outsideDir)).toEqual([])

    // Source unavailable returns 404 SOURCE_UNAVAILABLE
    await expect(
      store.install({ catalogId: 'acme/repo/missing-source', name: 'missing-source' }),
    ).rejects.toMatchObject({
      code: 'SOURCE_UNAVAILABLE',
      status: 404,
    })

    // Symlink pre-planted in skillDir pointing outside is blocked even with overwrite=true
    await writeFile(join(outsideDir, 'keep.txt'), 'untouched', 'utf8')
    await symlink(outsideDir, join(skillDir, 'symlink-victim'))
    snapshotFiles = [{ path: 'SKILL.md', contents: '---\nname: symlink-victim\ndescription: x\n---\n' }]
    const symlinkFetch = vi.fn(async () =>
      new Response(JSON.stringify({ hash: 'h-sym', files: snapshotFiles }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    )
    const symStore = new SkillStore({
      skillDir,
      skillsClient: new SkillsShClient({ fetch: symlinkFetch as unknown as typeof fetch }),
    })
    await expect(
      symStore.install({ catalogId: 'acme/repo/symlink-victim', name: 'symlink-victim', overwrite: true }),
    ).rejects.toThrow(PathSafetyError)
    expect(await readFile(join(outsideDir, 'keep.txt'), 'utf8')).toBe('untouched')
    expect(SkillStoreError).toBeDefined()
  })
})
