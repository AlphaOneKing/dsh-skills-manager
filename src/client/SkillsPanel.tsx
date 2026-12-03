import { useCallback, useEffect, useState } from 'react'
import type { HealthResponse } from '../shared/types.ts'
import css from './SkillsPanel.module.css'

export type TranslateFn = (key: string) => string

export interface SkillsPanelProps {
  t: TranslateFn
  apiBase?: string
}

type ActiveTab = 'browse' | 'installed'

export function SkillsPanel({ t, apiBase = '/dsh-skills-manager' }: SkillsPanelProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('browse')
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [healthLoading, setHealthLoading] = useState(true)
  const [healthError, setHealthError] = useState<string | null>(null)

  const loadHealth = useCallback(async () => {
    setHealthLoading(true)
    setHealthError(null)
    try {
      const response = await fetch(`${apiBase}/health`, {
        method: 'GET',
        headers: { accept: 'application/json' },
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const data = (await response.json()) as HealthResponse
      setHealth(data)
    } catch {
      setHealth(null)
      setHealthError(t('healthError'))
    } finally {
      setHealthLoading(false)
    }
  }, [apiBase, t])

  useEffect(() => {
    void loadHealth()
  }, [loadHealth])

  return (
    <div className={css.root}>
      <header className={css.header}>
        <div className={css.titleRow}>
          <h2 className={css.title}>{t('title')}</h2>
        </div>
        <p className={css.subtitle}>{t('subtitle')}</p>
      </header>

      {healthLoading && <div className={css.dirBar}>{t('loadingHealth')}</div>}

      {!healthLoading && healthError && (
        <div className={css.errorBox} role="alert">
          <span>{healthError}</span>
          <button type="button" className={css.button} onClick={() => void loadHealth()}>
            {t('retry')}
          </button>
        </div>
      )}

      {!healthLoading && health && (
        <div className={css.dirBar}>
          <span className={css.dirLabel}>{t('skillDirLabel')}:</span>
          <code className={css.dirCode}>{health.skillDir}</code>
        </div>
      )}

      <div className={css.tabs} role="tablist" aria-label={t('title')}>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'browse'}
          className={`${css.tab} ${activeTab === 'browse' ? css.tabActive : ''}`}
          onClick={() => setActiveTab('browse')}
        >
          {t('tabBrowse')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'installed'}
          className={`${css.tab} ${activeTab === 'installed' ? css.tabActive : ''}`}
          onClick={() => setActiveTab('installed')}
        >
          {t('tabInstalled')}
        </button>
      </div>

      {activeTab === 'browse' ? (
        <section className={css.card} role="tabpanel">
          <h3 className={css.cardTitle}>{t('browsePlaceholderTitle')}</h3>
          <p className={css.cardBody}>{t('browsePlaceholderBody')}</p>
        </section>
      ) : (
        <section className={css.card} role="tabpanel">
          <h3 className={css.cardTitle}>{t('installedPlaceholderTitle')}</h3>
          <p className={css.cardBody}>{t('installedPlaceholderBody')}</p>
        </section>
      )}
    </div>
  )
}
