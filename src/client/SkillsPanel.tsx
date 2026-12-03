import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import type {
  ApiErrorResponse,
  CatalogSkill,
  CheckUpdatesResponse,
  HealthResponse,
  InstallSkillResponse,
  InstalledSkillsResponse,
  ManagedSkillView,
  SearchResponse,
  SkillUpdateCheckResult,
  UninstallSkillResponse,
  UpdateSkillResponse,
} from '../shared/types.ts'
import css from './SkillsPanel.module.css'

export type TranslateFn = (key: string) => string

export interface SkillsPanelProps {
  t: TranslateFn
  apiBase?: string
}

type ActiveTab = 'browse' | 'installed'

type ConfirmIntent =
  | { kind: 'overwrite'; skill: CatalogSkill; message?: string }
  | { kind: 'update'; skill: ManagedSkillView }
  | { kind: 'uninstall'; skill: ManagedSkillView }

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

  const [managedSkills, setManagedSkills] = useState<ManagedSkillView[]>([])
  const [installedLoading, setInstalledLoading] = useState(false)
  const [installedError, setInstalledError] = useState<string | null>(null)

  const [updateChecks, setUpdateChecks] = useState<Record<string, SkillUpdateCheckResult>>({})
  const [checkingAll, setCheckingAll] = useState(false)
  const [busyKey, setBusyKey] = useState<string | null>(null)

  const [actionSuccess, setActionSuccess] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [confirmIntent, setConfirmIntent] = useState<ConfirmIntent | null>(null)

  const managedByCatalogId = useMemo(
    () => new Map(managedSkills.map((item) => [item.catalogId, item])),
    [managedSkills],
  )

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

  const loadInstalled = useCallback(
    async (options?: { silentError?: boolean }) => {
      setInstalledLoading(true)
      if (!options?.silentError) setInstalledError(null)
      try {
        const response = await fetch(`${apiBase}/installed`, {
          method: 'GET',
          headers: { accept: 'application/json' },
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const data = (await response.json()) as InstalledSkillsResponse
        setManagedSkills(Array.isArray(data.skills) ? data.skills : [])
        setInstalledError(null)
      } catch {
        if (!options?.silentError) setInstalledError(t('installedErrorFallback'))
      } finally {
        setInstalledLoading(false)
      }
    },
    [apiBase, t],
  )

  useEffect(() => {
    void loadHealth()
    void loadInstalled({ silentError: true })
  }, [loadHealth, loadInstalled])

  useEffect(() => {
    if (!confirmIntent) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && busyKey === null) {
        setConfirmIntent(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [confirmIntent, busyKey])

  const runSearch = useCallback(
    async (rawQuery: string) => {
      const trimmed = rawQuery.trim()
      setSearchHint(null)
      setSearchError(null)
      setActionError(null)
      setActionSuccess(null)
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

  const performInstall = useCallback(
    async (skill: CatalogSkill, overwrite: boolean) => {
      setBusyKey(`install:${skill.catalogId}`)
      setActionError(null)
      setActionSuccess(null)
      try {
        const response = await fetch(`${apiBase}/install`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({
            catalogId: skill.catalogId,
            name: skill.name,
            description: skill.description,
            source: skill.source,
            installs: skill.installs,
            url: skill.url,
            overwrite,
          }),
        })
        const payload = (await response.json().catch(() => ({}))) as InstallSkillResponse & ApiErrorResponse
        if (response.status === 409 && payload.code === 'ALREADY_INSTALLED' && !overwrite) {
          setConfirmIntent({ kind: 'overwrite', skill, message: payload.error })
          return
        }
        if (!response.ok) {
          setActionError(payload.error || t('installErrorFallback'))
          return
        }
        setConfirmIntent(null)
        setActionSuccess(`${t('installSuccessPrefix')}: ${payload.skill.localSkillName}`)
        await loadInstalled({ silentError: true })
      } catch {
        setActionError(t('installErrorFallback'))
      } finally {
        setBusyKey(null)
      }
    },
    [apiBase, loadInstalled, t],
  )

  const runCheckUpdates = useCallback(
    async (localSkillName?: string) => {
      setActionError(null)
      setActionSuccess(null)
      if (localSkillName) {
        setBusyKey(`check:${localSkillName}`)
      } else {
        setCheckingAll(true)
      }
      try {
        const response = await fetch(`${apiBase}/check-updates`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify(localSkillName ? { localSkillName } : {}),
        })
        const payload = (await response.json().catch(() => ({}))) as CheckUpdatesResponse & ApiErrorResponse
        if (!response.ok) {
          setActionError(payload.error || t('checkUpdatesErrorFallback'))
          return
        }
        const results = Array.isArray(payload.results) ? payload.results : []
        setUpdateChecks((prev) => {
          const next = { ...prev }
          for (const item of results) {
            next[item.localSkillName] = item
          }
          return next
        })
      } catch {
        setActionError(t('checkUpdatesErrorFallback'))
      } finally {
        setCheckingAll(false)
        setBusyKey(null)
      }
    },
    [apiBase, t],
  )

  const performUpdate = useCallback(
    async (skill: ManagedSkillView) => {
      setBusyKey(`update:${skill.localSkillName}`)
      setActionError(null)
      setActionSuccess(null)
      try {
        const response = await fetch(`${apiBase}/update`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ localSkillName: skill.localSkillName, confirmed: true }),
        })
        const payload = (await response.json().catch(() => ({}))) as UpdateSkillResponse & ApiErrorResponse
        if (!response.ok) {
          if (payload.code === 'SOURCE_UNAVAILABLE') {
            setUpdateChecks((prev) => ({
              ...prev,
              [skill.localSkillName]: {
                localSkillName: skill.localSkillName,
                catalogId: skill.catalogId,
                status: 'source-unavailable',
                installedHash: skill.installedHash,
                message: payload.error,
                checkedAt: new Date().toISOString(),
              },
            }))
          }
          setActionError(payload.error || t('updateErrorFallback'))
          setConfirmIntent(null)
          return
        }
        setConfirmIntent(null)
        setUpdateChecks((prev) => ({
          ...prev,
          [skill.localSkillName]: {
            localSkillName: skill.localSkillName,
            catalogId: skill.catalogId,
            status: 'up-to-date',
            installedHash: payload.nextHash,
            remoteHash: payload.nextHash,
            checkedAt: new Date().toISOString(),
          },
        }))
        setActionSuccess(
          payload.updated
            ? `${t('updateSuccessPrefix')}: ${skill.localSkillName}`
            : `${t('alreadyUpToDatePrefix')}: ${skill.localSkillName}`,
        )
        await loadInstalled({ silentError: true })
      } catch {
        setActionError(t('updateErrorFallback'))
        setConfirmIntent(null)
      } finally {
        setBusyKey(null)
      }
    },
    [apiBase, loadInstalled, t],
  )

  const performUninstall = useCallback(
    async (skill: ManagedSkillView) => {
      setBusyKey(`uninstall:${skill.localSkillName}`)
      setActionError(null)
      setActionSuccess(null)
      try {
        const response = await fetch(`${apiBase}/uninstall`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify({ localSkillName: skill.localSkillName, confirmed: true }),
        })
        const payload = (await response.json().catch(() => ({}))) as UninstallSkillResponse & ApiErrorResponse
        if (!response.ok) {
          setActionError(payload.error || t('uninstallErrorFallback'))
          setConfirmIntent(null)
          return
        }
        setConfirmIntent(null)
        setUpdateChecks((prev) => {
          const next = { ...prev }
          delete next[skill.localSkillName]
          return next
        })
        setActionSuccess(`${t('uninstallSuccessPrefix')}: ${skill.localSkillName}`)
        await loadInstalled({ silentError: true })
      } catch {
        setActionError(t('uninstallErrorFallback'))
        setConfirmIntent(null)
      } finally {
        setBusyKey(null)
      }
    },
    [apiBase, loadInstalled, t],
  )

  const handleInstallClick = (skill: CatalogSkill) => {
    if (managedByCatalogId.has(skill.catalogId)) {
      setConfirmIntent({ kind: 'overwrite', skill })
      return
    }
    void performInstall(skill, false)
  }

  const handleConfirmExecute = () => {
    if (!confirmIntent) return
    if (confirmIntent.kind === 'overwrite') {
      void performInstall(confirmIntent.skill, true)
    } else if (confirmIntent.kind === 'update') {
      void performUpdate(confirmIntent.skill)
    } else {
      void performUninstall(confirmIntent.skill)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void runSearch(query)
  }

  const renderUpdateBadge = (check: SkillUpdateCheckResult | undefined) => {
    if (!check) return null
    switch (check.status) {
      case 'up-to-date':
        return <span className={css.badgeSuccess}>{t('statusUpToDate')}</span>
      case 'update-available':
        return <span className={css.badgeInfo}>{t('statusUpdateAvailable')}</span>
      case 'source-unavailable':
        return <span className={css.badgeWarn}>{t('statusSourceUnavailable')}</span>
      case 'check-failed':
        return <span className={css.badgeError}>{t('statusCheckFailed')}</span>
    }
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
        <div className={css.tabGroup}>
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
            onClick={() => {
              setActiveTab('installed')
              void loadInstalled()
            }}
          >
            {t('tabInstalled')}
            {managedSkills.length > 0 ? ` (${managedSkills.length})` : ''}
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className={css.bannerSuccess} role="status">
          {actionSuccess}
        </div>
      )}

      {actionError && (
        <div className={css.errorBox} role="alert">
          <span>{actionError}</span>
        </div>
      )}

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
              {searchResults.map((skill) => {
                const isManaged = managedByCatalogId.has(skill.catalogId)
                const isBusy = busyKey === `install:${skill.catalogId}`
                return (
                  <article key={skill.catalogId} className={css.skillCard}>
                    <div className={css.skillHead}>
                      <div className={css.skillNameRow}>
                        <h3 className={css.skillName}>{skill.name}</h3>
                        {isManaged && <span className={css.badgeSuccess}>{t('installedBadge')}</span>}
                        {skill.sourceAvailability === 'unavailable' && (
                          <span className={css.badgeWarn}>{t('sourceUnavailableBadge')}</span>
                        )}
                      </div>
                      <div className={css.skillActions}>
                        <button
                          type="button"
                          className={isManaged ? css.secondaryButton : css.primaryButton}
                          disabled={isBusy}
                          onClick={() => handleInstallClick(skill)}
                        >
                          {isBusy
                            ? t('installingButton')
                            : isManaged
                              ? t('reinstallButton')
                              : t('installButton')}
                        </button>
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
                )
              })}
            </div>
          )}
        </section>
      ) : (
        <section role="tabpanel" className={css.list}>
          <div className={css.toolbar}>
            <span className={css.subtitle}>{t('tabInstalled')}</span>
            <div className={css.toolbarActions}>
              <button
                type="button"
                className={css.primaryButton}
                disabled={checkingAll || installedLoading || managedSkills.length === 0}
                onClick={() => void runCheckUpdates()}
              >
                {checkingAll ? t('checkingUpdatesButton') : t('checkUpdatesButton')}
              </button>
              <button
                type="button"
                className={css.secondaryButton}
                disabled={installedLoading}
                onClick={() => void loadInstalled()}
              >
                {t('refreshButton')}
              </button>
            </div>
          </div>

          {installedLoading && <div className={css.card}>{t('installedLoading')}</div>}

          {!installedLoading && installedError && (
            <div className={css.errorBox} role="alert">
              <span>{installedError}</span>
              <button type="button" className={css.button} onClick={() => void loadInstalled()}>
                {t('retry')}
              </button>
            </div>
          )}

          {!installedLoading && !installedError && managedSkills.length === 0 && (
            <div className={css.card}>
              <h3 className={css.cardTitle}>{t('installedEmptyTitle')}</h3>
              <p className={css.cardBody}>{t('installedEmptyBody')}</p>
            </div>
          )}

          {!installedLoading && !installedError && managedSkills.length > 0 && (
            <div className={css.list}>
              {managedSkills.map((skill) => {
                const check = updateChecks[skill.localSkillName]
                const isChecking = checkingAll || busyKey === `check:${skill.localSkillName}`
                const isUpdating = busyKey === `update:${skill.localSkillName}`
                const isUninstalling = busyKey === `uninstall:${skill.localSkillName}`
                const isAnyBusy = isChecking || isUpdating || isUninstalling
                return (
                  <article key={skill.localSkillName} className={css.skillCard}>
                    <div className={css.skillHead}>
                      <div className={css.skillNameRow}>
                        <h3 className={css.skillName}>{skill.name}</h3>
                        {skill.discoverableByDsh ? (
                          <span className={css.badgeSuccess}>{t('discoverableBadge')}</span>
                        ) : (
                          <span className={css.badgeWarn}>{t('notDiscoverableBadge')}</span>
                        )}
                        {renderUpdateBadge(check)}
                        {skill.frontmatterNormalized && (
                          <span className={css.badgeNeutral}>{t('normalizedNote')}</span>
                        )}
                      </div>
                      <div className={css.skillActions}>
                        <button
                          type="button"
                          className={css.secondaryButton}
                          disabled={isAnyBusy}
                          onClick={() => void runCheckUpdates(skill.localSkillName)}
                        >
                          {isChecking ? t('checkingUpdatesButton') : t('checkOneButton')}
                        </button>
                        <button
                          type="button"
                          className={check?.status === 'update-available' ? css.primaryButton : css.secondaryButton}
                          disabled={isAnyBusy || check?.status === 'source-unavailable'}
                          onClick={() => setConfirmIntent({ kind: 'update', skill })}
                        >
                          {isUpdating ? t('updatingButton') : t('updateButton')}
                        </button>
                        <button
                          type="button"
                          className={css.dangerButton}
                          disabled={isAnyBusy}
                          onClick={() => setConfirmIntent({ kind: 'uninstall', skill })}
                        >
                          {isUninstalling ? t('uninstallingButton') : t('uninstallButton')}
                        </button>
                      </div>
                    </div>
                    <p className={css.skillDesc}>{skill.description || t('noDescription')}</p>
                    {check?.message && <p className={css.statusDetail}>{check.message}</p>}
                    <div className={css.metaRow}>
                      <span className={css.metaSource}>
                        {t('localDirLabel')}: {skill.localSkillName}
                      </span>
                      <span className={css.metaSource}>{skill.source}</span>
                      <span className={css.metaSource}>
                        {t('hashLabel')}: {skill.installedHash.slice(0, 12)}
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
                )
              })}
            </div>
          )}
        </section>
      )}

      {confirmIntent && (
        <div className={css.dialogBackdrop}>
          <div className={css.dialog} role="dialog" aria-modal="true" aria-labelledby="confirm-action-title">
            <h3 id="confirm-action-title" className={css.dialogTitle}>
              {confirmIntent.kind === 'overwrite'
                ? `${t('overwriteConfirmTitle')}: ${confirmIntent.skill.name}`
                : confirmIntent.kind === 'update'
                  ? `${t('updateConfirmTitle')}: ${confirmIntent.skill.name}`
                  : `${t('uninstallConfirmTitle')}: ${confirmIntent.skill.name}`}
            </h3>
            <p className={css.dialogBody}>
              {confirmIntent.kind === 'overwrite'
                ? confirmIntent.message || t('overwriteConfirmBody')
                : confirmIntent.kind === 'update'
                  ? t('updateConfirmBody')
                  : t('uninstallConfirmBody')}
            </p>
            <div className={css.dialogTarget}>
              {confirmIntent.kind === 'overwrite'
                ? confirmIntent.skill.catalogId
                : `${health?.skillDir ? `${health.skillDir}/` : ''}${confirmIntent.skill.localSkillName}`}
            </div>
            <div className={css.dialogActions}>
              <button
                type="button"
                className={css.secondaryButton}
                disabled={busyKey !== null}
                onClick={() => setConfirmIntent(null)}
              >
                {t('cancelButton')}
              </button>
              <button
                type="button"
                className={confirmIntent.kind === 'uninstall' ? css.dangerButton : css.primaryButton}
                disabled={busyKey !== null}
                onClick={handleConfirmExecute}
              >
                {confirmIntent.kind === 'overwrite'
                  ? busyKey !== null
                    ? t('installingButton')
                    : t('confirmOverwriteButton')
                  : confirmIntent.kind === 'update'
                    ? busyKey !== null
                      ? t('updatingButton')
                      : t('confirmUpdateButton')
                    : busyKey !== null
                      ? t('uninstallingButton')
                      : t('confirmUninstallButton')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
