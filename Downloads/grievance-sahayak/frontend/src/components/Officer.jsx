import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import { StatusChip, UrgencyChip } from '../ui.jsx'

const FILTER_KEYS = ['all', 'filed', 'awaiting_approval', 'rejected']

/**
 * Officer tab: summary stats, status filter chips, refresh button, and
 * responsive table (card-list on mobile) backed by GET /grievances.
 */
function Officer({ t, urgencyLabels, statusLabels }) {
  const [grievances, setGrievances] = useState([])
  const [filter, setFilter] = useState('all')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const handleRefresh = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const data = await apiRequest('/grievances')
      setGrievances(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : '')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    apiRequest('/grievances')
      .then((data) => {
        if (!cancelled) {
          setGrievances(Array.isArray(data) ? data : [])
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error && err.message ? err.message : '')
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const totalCount = grievances.length
  const filedCount = grievances.filter((item) => item.status === 'filed').length
  const highCount = grievances.filter(
    (item) => (item.urgency || '').toLowerCase() === 'high'
  ).length

  const filtered =
    filter === 'all' ? grievances : grievances.filter((item) => item.status === filter)

  return (
    <section
      aria-labelledby="officer-heading"
      className="animate-screen-enter flex min-w-0 flex-col gap-5"
    >
      {/* Top Row: Heading + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 id="officer-heading" className="text-2xl font-bold tracking-tight text-white">
            {t.title}
          </h1>
          <p className="text-sm text-slate-300">{t.helper}</p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={isLoading}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-400/15 px-4 py-2 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-400/25 hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          <svg
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
          {isLoading ? t.refreshing : t.refresh}
        </button>
      </div>

      {/* 3 Stat Cards */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        <div className="rounded-2xl border border-indigo-400/30 bg-slate-950/60 p-3.5 shadow-lg shadow-indigo-950/30 sm:p-4">
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {t.stats.total}
          </p>
          <p className="mt-1 text-2xl font-bold text-white sm:text-3xl">{totalCount}</p>
        </div>

        <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 shadow-lg shadow-emerald-950/20 sm:p-4">
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            {t.stats.filed}
          </p>
          <p className="mt-1 text-2xl font-bold text-white sm:text-3xl">{filedCount}</p>
        </div>

        <div className="rounded-2xl border border-rose-400/35 bg-rose-500/10 p-3.5 shadow-lg shadow-rose-950/20 sm:p-4">
          <p className="truncate text-[11px] font-bold uppercase tracking-wider text-rose-300">
            {t.stats.high}
          </p>
          <p className="mt-1 text-2xl font-bold text-white sm:text-3xl">{highCount}</p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {FILTER_KEYS.map((key) => {
          const isActive = filter === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[44px] rounded-full border px-4 py-2 text-xs font-bold transition-all active:scale-[0.98] sm:text-sm ${
                isActive
                  ? 'border-cyan-400 bg-cyan-400 text-slate-950 shadow-sm shadow-cyan-500/20'
                  : 'border-indigo-400/30 bg-slate-900/65 text-slate-300 hover:border-cyan-400/50 hover:text-white'
              }`}
            >
              {t.filters[key]}
            </button>
          )
        })}
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-sm font-medium text-rose-200"
        >
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && (
        <div
          aria-hidden="true"
          className="flex flex-col gap-3 rounded-2xl border border-indigo-400/25 bg-slate-950/55 p-4"
        >
          <div className="h-10 w-full animate-pulse rounded-xl bg-slate-800/70" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-slate-800/55" />
          <div className="h-10 w-full animate-pulse rounded-xl bg-slate-800/40" />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && filtered.length === 0 && (
        <div className="rounded-2xl border border-indigo-400/25 bg-slate-950/55 p-6 text-center text-sm text-slate-300">
          {totalCount === 0 ? t.emptyAll : t.emptyFiltered}
        </div>
      )}

      {/* Mobile Card List (< sm) */}
      {!isLoading && filtered.length > 0 && (
        <div className="flex flex-col gap-3 sm:hidden">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col gap-3 rounded-2xl border border-indigo-400/30 bg-slate-950/60 p-4 shadow-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    {t.columns.trackingId}
                  </span>
                  <p className="break-all font-mono text-sm font-bold text-white">
                    {item.tracking_id || `${t.unissued} (${item.id})`}
                  </p>
                </div>
                <StatusChip status={item.status} labels={statusLabels} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-indigo-400/15 pt-2.5">
                <span className="text-sm font-semibold text-slate-200">{item.department}</span>
                <UrgencyChip urgency={item.urgency} labels={urgencyLabels} />
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Desktop Table (>= sm) */}
      {!isLoading && filtered.length > 0 && (
        <div className="hidden overflow-hidden rounded-2xl border border-indigo-400/30 bg-slate-950/60 shadow-xl shadow-indigo-950/30 sm:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-indigo-400/25 bg-slate-900/80 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <th scope="col" className="px-4 py-3.5">
                    {t.columns.trackingId}
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    {t.columns.department}
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    {t.columns.urgency}
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    {t.columns.status}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-400/15">
                {filtered.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-slate-900/50">
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-bold text-white sm:text-sm">
                      {item.tracking_id || (
                        <span className="font-sans text-xs italic text-slate-400">
                          {t.unissued} ({item.id})
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-slate-100">
                      {item.department}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <UrgencyChip urgency={item.urgency} labels={urgencyLabels} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusChip status={item.status} labels={statusLabels} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}

export default Officer
