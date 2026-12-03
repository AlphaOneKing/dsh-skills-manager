// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { apply, type ClientPluginContext } from '../src/client/index.ts'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('Slice 1: DSH WebUI Settings client registration', () => {
  it('registers locale dictionaries, settings.section, and renders the Skills panel shell', async () => {
    const registeredLocales: Array<{ ns: string; dicts: Record<string, Record<string, string>> }> = []
    const registeredSlots: Array<{ options: Record<string, unknown>; render: (props?: Record<string, unknown>) => unknown }> = []

    const ctx: ClientPluginContext = {
      effect(cb) {
        cb()
      },
      locale: {
        register(ns, dicts) {
          registeredLocales.push({ ns, dicts })
          return () => {}
        },
        bind(ns) {
          return (key: string) => {
            const dict = registeredLocales.find((entry) => entry.ns === ns)?.dicts.en
            return dict?.[key] ?? key
          }
        },
        subscribe() {
          return () => {}
        },
        getSnapshot() {
          return { active: 'en' }
        },
      },
      slots: {
        inject(_slotName, cb) {
          cb()
        },
        register(options, renderFn) {
          registeredSlots.push({ options, render: renderFn })
          return () => {}
        },
      },
    }

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          ok: true,
          plugin: 'dsh-skills-manager',
          version: '0.1.0',
          skillDir: '/Users/demo/.dsh/skills',
        }),
      }),
    )

    apply(ctx)

    expect(registeredLocales.some((entry) => entry.ns === 'dsh-skills-manager')).toBe(true)
    const section = registeredSlots.find((s) => s.options.name === 'settings.section')
    expect(section).toBeDefined()
    expect(section?.options.id).toBe('skills-manager')
    expect(registeredSlots.some((s) => s.options.name === 'settings.section.icon')).toBe(true)

    const element = section!.render({})
    render(createElement('div', null, element as React.ReactNode))

    expect(screen.getByRole('tab', { name: /Browse Skills\.sh/i })).toBeTruthy()
    expect(screen.getByRole('tab', { name: /Installed/i })).toBeTruthy()

    await waitFor(() => {
      expect(screen.getByText('/Users/demo/.dsh/skills')).toBeTruthy()
    })
  })
})
