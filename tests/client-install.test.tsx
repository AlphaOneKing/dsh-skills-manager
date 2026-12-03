// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { SkillsPanel } from '../src/client/SkillsPanel.tsx'
import { en } from '../src/client/locales.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const t = (key: string) => en[key] ?? key

describe('Slice 3: Install confirmation and Managed Skills UI', () => {
  it('asks for explicit user confirmation before overwriting an existing skill and updates Managed Skills list', async () => {
    const installPayloads: Array<Record<string, unknown>> = []
    let installedSkills: Array<Record<string, unknown>> = []

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL, init?: RequestInit) => {
        const url = String(input)
        if (url.endsWith('/health')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ ok: true, plugin: 'dsh-skills-manager', version: '0.1.0', skillDir: '/tmp/skills' }),
          }
        }
        if (url.endsWith('/installed')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ skills: installedSkills, skillDir: '/tmp/skills' }),
          }
        }
        if (url.includes('/search?')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              query: 'react',
              count: 1,
              skills: [
                {
                  catalogId: 'vercel-labs/agent-skills/react-rules',
                  name: 'react-rules',
                  description: 'React performance rules.',
                  source: 'vercel-labs/agent-skills',
                  installs: 5000,
                  url: 'https://www.skills.sh/vercel-labs/agent-skills/react-rules',
                  sourceAvailability: 'available',
                },
              ],
            }),
          }
        }
        if (url.endsWith('/install')) {
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
          installPayloads.push(body)
          if (!body.overwrite) {
            return {
              ok: false,
              status: 409,
              json: async () => ({
                error: 'Skill directory "react-rules" already exists.',
                code: 'ALREADY_INSTALLED',
              }),
            }
          }
          const created = {
            catalogId: 'vercel-labs/agent-skills/react-rules',
            localSkillName: 'react-rules',
            name: 'react-rules',
            description: 'React performance rules.',
            source: 'vercel-labs/agent-skills',
            installs: 5000,
            url: 'https://www.skills.sh/vercel-labs/agent-skills/react-rules',
            installedHash: 'abcdef1234567890',
            installedAt: '2026-12-03T00:00:00.000Z',
            updatedAt: '2026-12-03T00:00:00.000Z',
            frontmatterNormalized: false,
            discoverableByDsh: true,
            existsOnDisk: true,
          }
          installedSkills = [created]
          return {
            ok: true,
            status: 200,
            json: async () => ({ skill: created, overwritten: true, frontmatterNormalized: false }),
          }
        }
        throw new Error(`Unexpected fetch: ${url}`)
      }),
    )

    render(<SkillsPanel t={t} />)

    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'react' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /^Install$/i })).toBeTruthy()
    })

    // First click hits 409 ALREADY_INSTALLED -> must open confirmation dialog instead of silently overwriting
    fireEvent.click(screen.getByRole('button', { name: /^Install$/i }))

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeTruthy()
    })
    expect(installPayloads).toHaveLength(1)
    expect(installPayloads[0]?.overwrite).toBe(false)

    // Confirm overwrite
    fireEvent.click(screen.getByRole('button', { name: /Confirm Overwrite/i }))

    await waitFor(() => {
      expect(installPayloads).toHaveLength(2)
    })
    expect(installPayloads[1]?.overwrite).toBe(true)

    // Switch to Installed tab and verify Managed Skill is listed
    fireEvent.click(screen.getByRole('tab', { name: /Installed/i }))
    await waitFor(() => {
      expect(screen.getByText('react-rules')).toBeTruthy()
      expect(screen.getByText(/Discoverable by DSH/i)).toBeTruthy()
    })
  })
})
