import { useEffect, useState } from 'react'
import { copyToClipboard } from '../api.js'
import { HorizontalTimeline, UrgencyChip } from '../ui.jsx'

/**
 * File > Done: confirmation screen with animated checkmark, copyable tracking ID
 * pill, department & urgency chips, 3-stage timeline, and Track / File another actions.
 */
function Done({ grievance, onTrack, onFileAnother, t, timelineLabels, urgencyLabels }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  if (!grievance) return null

  const handleCopy = async () => {
    const ok = await copyToClipboard(grievance.tracking_id)
    if (ok) setCopied(true)
  }

  return (
    <section
      aria-labelledby="done-heading"
      className="animate-screen-enter flex min-w-0 flex-col gap-5"
    >
      <div className="flex flex-col items-center gap-4 rounded-2xl border border-emerald-400/40 bg-slate-950/60 p-5 text-center shadow-xl shadow-indigo-950/40 backdrop-blur-md sm:p-7">
        {/* Animated Checkmark */}
        <span
          aria-hidden="true"
          className="animate-check-pop flex h-16 w-16 items-center justify-center rounded-full border-2 border-emerald-300/70 bg-emerald-400/20 text-emerald-300 shadow-lg shadow-emerald-500/20"
        >
          <svg
            className="h-8 w-8"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>

        <div className="flex flex-col gap-1">
          <h2 id="done-heading" className="text-2xl font-bold text-white">
            {t.title}
          </h2>
          <p className="text-sm text-slate-300">{t.helper}</p>
        </div>

        {/* Copyable Tracking ID Pill */}
        <div className="flex w-full max-w-md flex-col items-center gap-2 rounded-2xl border border-cyan-400/50 bg-slate-900/80 p-3 sm:flex-row sm:justify-between sm:px-4">
          <div className="min-w-0 text-center sm:text-left">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              {t.trackingId}
            </span>
            <span className="break-all font-mono text-lg font-bold tracking-wider text-white sm:text-xl">
              {grievance.tracking_id}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/60 bg-cyan-400/15 px-4 py-2 text-xs font-bold text-cyan-200 transition-colors hover:border-cyan-300 hover:bg-cyan-400/25 hover:text-white active:scale-[0.98] sm:w-auto"
          >
            {copied ? t.copied : t.copy}
          </button>
        </div>

        {/* Department + Urgency Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border border-indigo-400/40 bg-indigo-500/15 px-3 py-1 text-xs font-bold text-indigo-200">
            {grievance.department}
          </span>
          <UrgencyChip urgency={grievance.urgency} labels={urgencyLabels} />
        </div>

        {/* 3-stage Horizontal Timeline */}
        <div className="mt-2 w-full rounded-xl border border-indigo-400/25 bg-slate-900/65 p-4">
          <HorizontalTimeline status={grievance.status} labels={timelineLabels} />
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onTrack(grievance)}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-cyan-300/60 bg-cyan-400 px-6 py-3 text-base font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-300 active:scale-[0.99]"
        >
          {t.trackBtn}
        </button>

        <button
          type="button"
          onClick={onFileAnother}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-indigo-400/40 bg-slate-900/70 px-6 py-3 text-base font-bold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white active:scale-[0.99]"
        >
          {t.fileAnother}
        </button>
      </div>
    </section>
  )
}

export default Done
