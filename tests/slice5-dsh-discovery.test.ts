import { afterEach, describe, expect, it, vi } from 'vitest'
import { mkdtemp, mkdir, readFile, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { validateSkillMdForDsh } from '../src/frontmatter.ts'
import { STATE_DIR_NAME } from '../src/paths.ts'
import { SkillStore } from '../src/skill-store.ts'
import { SkillsShClient } from '../src/skills-sh-client.ts'

const tempDirs: string[] = []

afterEach(async () => {
  while (tempDirs.length > 0) {
    await rm(tempDirs.pop()!, { recursive: true, force: true })
  }
})

/** Simulates @deepseek-ai/dsh-skill-filesystem's depth-1 scan of $DSH_HOME/skills. */
async function scanLikeDshSkillFilesystem(skillDir: string): Promise<Array<{ name: string; description: string }>> {
  const entries = await readdir(skillDir, { withFileTypes: true })
  const discovered: Array<{ name: string; description: string }> = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    try {
      const content = await readFile(join(skillDir, entry.name, 'SKILL.md'), 'utf8')
      const check = validateSkillMdForDsh(content)
      if (check.valid) {
        discovered.push({ name: check.name, description: check.description })
      }
    } catch {
      // Directories without SKILL.md (such as .skills-manager) are ignored by DSH.
    }
  }
  return discovered
}

describe('Slice 5: DSH filesystem discovery parity across full lifecycle', () => {
  it('ensures installed and updated skills are discovered by DSH while .skills-manager is ignored', async () => {
    const root = await mkdtemp(join(tmpdir(), 'dsh-skills-s5-'))
    tempDirs.push(root)
    const skillDir = join(root, 'skills')
    await mkdir(skillDir, { recursive: true })

    let version = 1
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          hash: version === 1 ? 'hash-111' : 'hash-222',
          files: [
            {
              path: 'SKILL.md',
              contents:
                version === 1
                  ? '---\nname: TypeScript_Pro\n---\n# TypeScript Pro v1\n'
                  : '---\nname: typescript-pro\ndescription: Updated TS skill v2\n---\n# TypeScript Pro v2\n',
            },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
    )

    const store = new SkillStore({
      skillDir,
      skillsClient: new SkillsShClient({ fetch: fetchMock as unknown as typeof fetch }),
    })

    // Install -> DSH discovers typescript-pro and ignores .skills-manager
    await store.install({
      catalogId: 'acme/skills/typescript-pro',
      name: 'TypeScript_Pro',
      description: 'TypeScript best practices',
    })
    const entries = await readdir(skillDir)
    expect(entries).toContain(STATE_DIR_NAME)
    expect(await scanLikeDshSkillFilesystem(skillDir)).toEqual([
      { name: 'typescript-pro', description: 'TypeScript best practices' },
    ])

    // Check update -> detects update-available -> update -> DSH discovers v2 description
    version = 2
    const checks = await store.checkUpdates()
    expect(checks[0]?.status).toBe('update-available')
    await store.update('typescript-pro')
    expect(await scanLikeDshSkillFilesystem(skillDir)).toEqual([
      { name: 'typescript-pro', description: 'Updated TS skill v2' },
    ])

    // Uninstall -> DSH no longer discovers it
    await store.uninstall('typescript-pro')
    expect(await scanLikeDshSkillFilesystem(skillDir)).toEqual([])
  })
})
