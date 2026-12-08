import { useEffect, useState } from 'react'
import { apiRequest, copyToClipboard } from '../api.js'
import {
  DepartmentIcon,
  HorizontalTimeline,
  StatusChip,
  UrgencyChip,
} from '../ui.jsx'

/**
 * Track tab: search by tracking ID via GET /grievances, display status card +
 * 3-stage timeline, and allow tapping recent grievances filed in this session.
 */
function Track({
  initialGrievance = null,
  initialQuery = '',
  recentGrievances = [],
  t,
  timelineLabels,
  urgencyLabels,
  statusLabels,
}) {
  const [lookupId, setLookupId] = useState(
    initialQuery || initialGrievance?.tracking_id || ''
  )
  const [result, setResult] = useState(initialGrievance)
  const [isSearching, setIsSearching] = useState(Boolean(initialQuery && !initialGrievance))
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    if (!initialQuery || initialGrievance) return undefined
    let cancelled = false

    apiRequest('/grievances')
      .then((data) => {
        if (cancelled) return
        const target = initialQuery.trim().toUpperCase()
        const match = Array.isArray(data)
          ? data.find((item) => item.tracking_id && item.tracking_id.toUpperCase() === target)
          : null

        if (match) {
          setResult(match)
          setNotFound(false)
        } else {
          setResult(null)
          setNotFound(true)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error && err.message ? err.message : '')
        }
      })
      .finally(() => {
        if (!cancelled) setIsSearching(false)
      })

    return () => {
      cancelled = true
    }
  }, [initialQuery, initialGrievance])

  const runSearch = async (queryText) => {
    const trimmed = queryText.trim()
    setNotFound(false)
    setError('')
    setCopied(false)

    if (!trimmed) {
      setError(t.emptyInput)
      return
    }

    setIsSearching(true)
    try {
      const data = await apiRequest('/grievances')
      const normalized = trimmed.toUpperCase()
      const match = Array.isArray(data)
        ? data.find(
            (item) => item.tracking_id && item.tracking_id.toUpperCase() === normalized
          )
        : null

      if (!match) {
        setResult(null)
        setNotFound(true)
        return
      }

      setResult(match)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : '')
    } finally {
      setIsSearching(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    runSearch(lookupId)
  }

  const handleRecentTap = (item) => {
    setLookupId(item.tracking_id || '')
    setResult(item)
    setNotFound(false)
    setError('')
    setCopied(false)
  }

  const handleCopy = async () => {
    const ok = await copyToClipboard(result?.tracking_id)
    if (ok) setCopied(true)
  }

  return (
    <section
      aria-labelledby="track-heading"
      className="animate-screen-enter flex min-w-0 flex-col gap-5"
    >
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 id="track-heading" className="text-2xl font-bold tracking-tight text-white">
          {t.title}
        </h1>
        <p className="text-sm text-slate-300">{t.helper}</p>
      </div>

      {/* Search Box */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-3 rounded-2xl border border-indigo-400/30 bg-slate-950/60 p-4 shadow-xl shadow-indigo-950/40 backdrop-blur-md sm:flex-row sm:p-5"
      >
        <input
          type="text"
          value={lookupId}
          onChange={(e) => setLookupId(e.target.value)}
          disabled={isSearching}
          placeholder={t.placeholder}
          aria-label={t.placeholder}
          className="min-h-[44px] w-full min-w-0 flex-1 rounded-xl border border-indigo-400/35 bg-slate-900/75 px-4 py-2.5 font-mono text-sm text-white placeholder-slate-400 outline-none transition-colors focus:border-cyan-400 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isSearching}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-xl border border-cyan-300/60 bg-cyan-400 px-6 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[120px]"
        >
          {isSearching ? t.searching : t.searchBtn}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {notFound && (
        <div
          role="status"
          className="rounded-xl border border-amber-400/45 bg-amber-500/15 px-4 py-3 text-sm font-semibold text-amber-200"
        >
          {t.notFound}
        </div>
      )}

      {/* Loading Skeleton */}
      {isSearching && (
        <div
          aria-hidden="true"
          className="flex flex-col gap-3 rounded-2xl border border-indigo-400/25 bg-slate-950/55 p-5"
        >
          <div className="h-6 w-48 animate-pulse rounded-lg bg-slate-800" />
          <div className="h-4 w-32 animate-pulse rounded-lg bg-slate-800/80" />
          <div className="mt-2 h-14 w-full animate-pulse rounded-xl bg-slate-800/60" />
        </div>
      )}

      {/* Result Card + Timeline */}
      {!isSearching && result && (
        <div className="rounded-2xl border border-cyan-400/45 bg-slate-950/60 p-4 shadow-xl shadow-cyan-950/30 backdrop-blur-md sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-400/15 text-cyan-300">
                <DepartmentIcon department={result.department} className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                  {t.trackingId}
                </span>
                <p className="break-all font-mono text-lg font-bold text-white sm:text-xl">
                  {result.tracking_id || result.id}
                </p>
              </div>
            </div>

            {result.tracking_id && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-xl border border-cyan-400/55 bg-cyan-400/15 px-4 py-2 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-400/25 hover:text-white active:scale-[0.98] sm:w-auto"
              >
                {copied ? t.copied : t.copy}
              </button>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-200">
              {result.department}
            </span>
            <UrgencyChip urgency={result.urgency} labels={urgencyLabels} />
            <StatusChip status={result.status} labels={statusLabels} />
          </div>

          <div className="mt-5 rounded-xl border border-indigo-400/25 bg-slate-900/65 p-4">
            <HorizontalTimeline status={result.status} labels={timelineLabels} />
          </div>
        </div>
      )}

      {!isSearching && !result && !notFound && !error && (
        <div className="rounded-2xl border border-indigo-400/25 bg-slate-950/40 p-5 text-center text-sm text-slate-400">
          {t.emptyState}
        </div>
      )}

      {/* Session Recent List */}
      {recentGrievances.length > 0 && (
        <div className="flex flex-col gap-2.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t.recentTitle}
          </h2>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {recentGrievances.map((item) => {
              const isSelected = result?.tracking_id === item.tracking_id
              return (
                <button
                  key={item.tracking_id || item.id}
                  type="button"
                  onClick={() => handleRecentTap(item)}
                  className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-all active:scale-[0.99] ${
                    isSelected
                      ? 'border-cyan-400/60 bg-cyan-400/15'
                      : 'border-indigo-400/25 bg-slate-900/60 hover:border-cyan-400/45'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-bold text-white sm:text-sm">
                      {item.tracking_id}
                    </p>
                    <p className="truncate text-xs text-slate-400">{item.department}</p>
                  </div>
                  <UrgencyChip urgency={item.urgency} labels={urgencyLabels} />
                </button>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}

export default Track
