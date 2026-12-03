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

describe('Slice 2: Browse Skills.sh UI', () => {
  it('renders search results with name, description, source, installs, and Skills.sh link', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = String(input)
        if (url.endsWith('/health')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ ok: true, plugin: 'dsh-skills-manager', version: '0.1.0', skillDir: '/tmp/skills' }),
          }
        }
        if (url.includes('/search?q=react')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              query: 'react',
              count: 1,
              skills: [
                {
                  catalogId: 'vercel-labs/agent-skills/vercel-react-best-practices',
                  name: 'vercel-react-best-practices',
                  description: 'React and Next.js performance guidelines.',
                  source: 'vercel-labs/agent-skills',
                  installs: 952924,
                  url: 'https://www.skills.sh/vercel-labs/agent-skills/vercel-react-best-practices',
                  sourceAvailability: 'available',
                },
              ],
            }),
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
      expect(screen.getByText('vercel-react-best-practices')).toBeTruthy()
    })
    expect(screen.getByText('React and Next.js performance guidelines.')).toBeTruthy()
    expect(screen.getByText('vercel-labs/agent-skills')).toBeTruthy()
    expect(screen.getByText(/952\.9K/i)).toBeTruthy()
    const link = screen.getByRole('link', { name: /Skills\.sh/i })
    expect(link.getAttribute('href')).toBe('https://www.skills.sh/vercel-labs/agent-skills/vercel-react-best-practices')
  })

  it('displays empty state and network error with retry action', async () => {
    let failNext = true
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: string | URL) => {
        const url = String(input)
        if (url.endsWith('/health')) {
          return {
            ok: true,
            status: 200,
            json: async () => ({ ok: true, plugin: 'dsh-skills-manager', version: '0.1.0', skillDir: '/tmp/skills' }),
          }
        }
        if (url.includes('/search?')) {
          if (failNext) {
            failNext = false
            return {
              ok: false,
              status: 502,
              json: async () => ({ error: 'Network error', code: 'NETWORK_ERROR' }),
            }
          }
          return {
            ok: true,
            status: 200,
            json: async () => ({ query: 'unknown-xyz', count: 0, skills: [] }),
          }
        }
        throw new Error(`Unexpected fetch: ${url}`)
      }),
    )

    render(<SkillsPanel t={t} />)
    const input = screen.getByRole('searchbox')
    fireEvent.change(input, { target: { value: 'unknown-xyz' } })
    fireEvent.submit(input.closest('form')!)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeTruthy()
    })

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }))

    await waitFor(() => {
      expect(screen.getByText(/No matching skills found/i)).toBeTruthy()
    })
  })
})
