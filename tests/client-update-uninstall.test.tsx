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

describe('Slice 4: Update check, confirmed update, and confirmed uninstall UI', () => {
  it('checks updates, requires confirmation before updating, and requires confirmation before uninstalling', async () => {
    const updateCalls: Array<Record<string, unknown>> = []
    const uninstallCalls: Array<Record<string, unknown>> = []
    let managed = [
      {
        catalogId: 'acme/repo/demo-skill',
        localSkillName: 'demo-skill',
        name: 'demo-skill',
        description: 'Demo skill description.',
        source: 'acme/repo',
        installs: 2400,
        url: 'https://www.skills.sh/acme/repo/demo-skill',
        installedHash: '111111111111',
        installedAt: '2026-12-03T00:00:00.000Z',
        updatedAt: '2026-12-03T00:00:00.000Z',
        frontmatterNormalized: false,
        existsOnDisk: true,
        discoverableByDsh: true,
      },
    ]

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
            json: async () => ({ skills: managed, skillDir: '/tmp/skills' }),
          }
        }
        if (url.endsWith('/check-updates')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              results: [
                {
                  localSkillName: 'demo-skill',
                  catalogId: 'acme/repo/demo-skill',
                  status: 'update-available',
                  installedHash: '111111111111',
                  remoteHash: '222222222222',
                  checkedAt: '2026-12-03T00:05:00.000Z',
                },
              ],
            }),
          }
        }
        if (url.endsWith('/update')) {
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
          updateCalls.push(body)
          managed = [{ ...managed[0]!, installedHash: '222222222222' }]
          return {
            ok: true,
            status: 200,
            json: async () => ({
              skill: managed[0],
              updated: true,
              previousHash: '111111111111',
              nextHash: '222222222222',
            }),
          }
        }
        if (url.endsWith('/uninstall')) {
          const body = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>
          uninstallCalls.push(body)
          managed = []
          return {
            ok: true,
            status: 200,
            json: async () => ({ removed: true, localSkillName: 'demo-skill' }),
          }
        }
        throw new Error(`Unexpected fetch: ${url}`)
      }),
    )

    render(<SkillsPanel t={t} />)

    fireEvent.click(screen.getByRole('tab', { name: /Installed/i }))
    await waitFor(() => {
      expect(screen.getByText('demo-skill')).toBeTruthy()
    })

    // Check all updates
    fireEvent.click(screen.getByRole('button', { name: /Check Updates/i }))
    await waitFor(() => {
      expect(screen.getByText(/Update available/i)).toBeTruthy()
    })

    // Click Update -> opens confirmation dialog -> confirm
    fireEvent.click(screen.getByRole('button', { name: /^Update$/i }))
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeTruthy()
    })
    expect(updateCalls).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: /Confirm Update/i }))
    await waitFor(() => {
      expect(updateCalls).toEqual([{ localSkillName: 'demo-skill', confirmed: true }])
    })

    // Click Uninstall -> opens confirmation dialog -> confirm
    fireEvent.click(screen.getByRole('button', { name: /^Uninstall$/i }))
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeTruthy()
    })
    expect(uninstallCalls).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: /Confirm Uninstall/i }))
    await waitFor(() => {
      expect(uninstallCalls).toEqual([{ localSkillName: 'demo-skill', confirmed: true }])
    })
    await waitFor(() => {
      expect(screen.getByText(/No Managed Skills Installed Yet/i)).toBeTruthy()
    })
  })
})
