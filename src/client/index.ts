import { createElement as h, useSyncExternalStore } from 'react'
import { en, zh } from './locales.ts'
import { SkillsPanel, type TranslateFn } from './SkillsPanel.tsx'

export const name = 'dsh-skills-manager'
export const inject = ['slots', 'locale']

const NS = 'dsh-skills-manager'
const SECTION_ID = 'skills-manager'

export interface LocaleServiceLike {
  register(namespace: string, dicts: { zh: Record<string, string>; en: Record<string, string> }): unknown
  bind(namespace: string): TranslateFn
  subscribe(callback: () => void): () => void
  getSnapshot(): { active: string; revision?: number }
}

export interface SlotsServiceLike {
  inject(slotName: string, register: () => unknown): void
  register(options: Record<string, unknown>, render: (props?: Record<string, unknown>) => unknown): unknown
}

export interface ClientPluginContext {
  effect(callback: () => unknown, label?: string): void
  locale: LocaleServiceLike
  slots: SlotsServiceLike
}

function SkillsIcon({ size = 16 }: { size?: number }) {
  return h(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': 'true',
    },
    h('path', { d: 'M12 3l7 4v10l-7 4-7-4V7l7-4z' }),
    h('path', { d: 'M12 12l7-4' }),
    h('path', { d: 'M12 12v9' }),
    h('path', { d: 'M12 12L5 8' }),
  )
}

function LocalizedSkillsPanel({ locale, t }: { locale: LocaleServiceLike; t: TranslateFn }) {
  useSyncExternalStore(
    (cb) => locale.subscribe(cb),
    () => {
      const snap = locale.getSnapshot()
      return `${snap.active}:${snap.revision ?? 0}`
    },
  )
  return h(SkillsPanel, { t })
}

export function apply(ctx: ClientPluginContext): void {
  try {
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-skills-manager: locales')
    const t = ctx.locale.bind(NS)

    ctx.slots.inject('settings.section.icon', () =>
      ctx.slots.register(
        {
          name: 'settings.section.icon',
          id: SECTION_ID,
        },
        (ownerProps: { size?: number } = {}) => h(SkillsIcon, { size: ownerProps.size ?? 16 }),
      ),
    )

    ctx.slots.inject('settings.section', () =>
      ctx.slots.register(
        {
          name: 'settings.section',
          id: SECTION_ID,
          order: 45,
          label: () => t('nav'),
          locale: NS,
          inject: () => ({ t }),
        },
        () => h(LocalizedSkillsPanel, { locale: ctx.locale, t }),
      ),
    )
  } catch (error) {
    console.error('[dsh-skills-manager] failed to mount settings client entry:', error)
  }
}
