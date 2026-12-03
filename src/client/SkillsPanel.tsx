import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { ApiErrorResponse, CatalogSkill, HealthResponse, SearchResponse } from '../shared/types.ts'
import css from './SkillsPanel.module.css'

export type TranslateFn = (key: string) => string

export interface SkillsPanelProps {
  t: TranslateFn
  apiBase?: string
}

type ActiveTab = 'browse' | 'installed'

const QUICK_QUERIES = ['react', 'typescript', 'testing', 'python', 'docker']

export function formatInstalls(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`
  return String(count)
}

export function SkillsPanel({ t, apiBase = '/dsh-skills-manager' }: SkillsPanelProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>('browse')
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [healthLoading, setHealthLoading] = useState(true)
  const [healthError, setHealthError] = useState<string | null>(null)

  const [query, setQuery] = useState('')
  const [lastSearchedQuery, setLastSearchedQuery] = useState<string | null>(null)
  const [searchResults, setSearchResults] = useState<CatalogSkill[]>([])
  const [searching, setSearching] = useState(false)
  const [searchHint, setSearchHint] = useState<string | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)

  const loadHealth = useCallback(async () => {
    setHealthLoading(true)
    setHealthError(null)
    try {
      const response = await fetch(`${apiBase}/health`, {
        method: 'GET',
        headers: { accept: 'application/json' },
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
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

  const runSearch = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim()
      setSearchHint(null)
      setSearchError(null)
      if (trimmed.length < 2) {
        setSearchHint(t('queryTooShort'))
        return
      }
      setSearching(true)
      setLastSearchedQuery(trimmed)
      try {
        const response = await fetch(`${apiBase}/search?q=${encodeURIComponent(trimmed)}&limit=15`, {
          method: 'GET',
          headers: { accept: 'application/json' },
        })
        if (!response.ok) {
          const errBody = (await response.json().catch(() => ({}))) as ApiErrorResponse
          if (errBody.code === 'QUERY_TOO_SHORT') {
            setSearchHint(t('queryTooShort'))
            return
          }
          setSearchError(errBody.error || t('searchErrorFallback'))
          return
        }
        const data = (await response.json()) as SearchResponse
        setSearchResults(data.skills)
      } catch {
        setSearchError(t('searchErrorFallback'))
      } finally {
        setSearching(false)
      }
    },
    [apiBase, t],
  )

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void runSearch(query)
  }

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
        <section role="tabpanel" className={css.list}>
          <form className={css.searchForm} onSubmit={handleSubmit}>
            <input
              type="search"
              className={css.searchInput}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
            />
            <button type="submit" className={css.primaryButton} disabled={searching}>
              {searching ? t('searching') : t('searchButton')}
            </button>
          </form>

          <div className={css.quickRow}>
            <span>{t('quickSearchLabel')}</span>
            {QUICK_QUERIES.map((keyword) => (
              <button
                key={keyword}
                type="button"
                className={css.chip}
                onClick={() => {
                  setQuery(keyword)
                  void runSearch(keyword)
                }}
              >
                {keyword}
              </button>
            ))}
          </div>

          {searchHint && <div className={css.hintBox}>{searchHint}</div>}

          {searchError && (
            <div className={css.errorBox} role="alert">
              <span>{searchError}</span>
              <button
                type="button"
                className={css.button}
                onClick={() => void runSearch(lastSearchedQuery ?? query)}
              >
                {t('retry')}
              </button>
            </div>
          )}

          {searching && <div className={css.card}>{t('searching')}</div>}

          {!searching && !searchError && lastSearchedQuery === null && (
            <div className={css.card}>
              <h3 className={css.cardTitle}>{t('searchIdleTitle')}</h3>
              <p className={css.cardBody}>{t('searchIdleBody')}</p>
            </div>
          )}

          {!searching && !searchError && lastSearchedQuery !== null && searchResults.length === 0 && (
            <div className={css.card}>
              <h3 className={css.cardTitle}>{t('searchEmptyTitle')}</h3>
              <p className={css.cardBody}>{t('searchEmptyBody')}</p>
            </div>
          )}

          {!searching && !searchError && searchResults.length > 0 && (
            <div className={css.list}>
              {searchResults.map((skill) => (
                <article key={skill.catalogId} className={css.skillCard}>
                  <div className={css.skillHead}>
                    <div className={css.skillNameRow}>
                      <h3 className={css.skillName}>{skill.name}</h3>
                      {skill.sourceAvailability === 'unavailable' && (
                        <span className={css.badgeWarn}>{t('sourceUnavailableBadge')}</span>
                      )}
                    </div>
                  </div>
                  <p className={css.skillDesc}>{skill.description || t('noDescription')}</p>
                  <div className={css.metaRow}>
                    <span className={css.metaSource}>{skill.source}</span>
                    <span>
                      {formatInstalls(skill.installs)} {t('installsSuffix')}
                    </span>
                    <a
                      className={css.link}
                      href={skill.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t('openOnSkillsSh')}
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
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
