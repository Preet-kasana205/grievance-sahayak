const URGENCY_STYLES = {
  high: {
    chip: 'border-rose-400/50 bg-rose-500/20 text-rose-200',
    dot: 'bg-rose-400',
  },
  medium: {
    chip: 'border-amber-400/50 bg-amber-500/20 text-amber-200',
    dot: 'bg-amber-400',
  },
  low: {
    chip: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
    dot: 'bg-emerald-400',
  },
}

const STATUS_STYLES = {
  filed: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
  awaiting_approval: 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
  rejected: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
  duplicate: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  draft: 'border-indigo-400/45 bg-indigo-500/15 text-indigo-200',
}

export function DepartmentIcon({ department, className = 'h-6 w-6' }) {
  const dept = (department || '').toLowerCase()

  if (dept.includes('electric')) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
    )
  }

  if (dept.includes('water')) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    )
  }

  if (dept.includes('voter') || dept.includes('epic')) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect width="18" height="14" x="3" y="5" rx="2" />
        <circle cx="9" cy="11" r="2" />
        <path d="M14 10h4" />
        <path d="M14 14h4" />
      </svg>
    )
  }

  if (dept.includes('nagar')) {
    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 6h18" />
        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      </svg>
    )
  }

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

export function UrgencyChip({ urgency, labels }) {
  const key = (urgency || 'low').toLowerCase()
  const style = URGENCY_STYLES[key] || URGENCY_STYLES.low
  const text = labels?.[key] || urgency

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${style.chip}`}
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${style.dot}`} />
      {text}
    </span>
  )
}

export function StatusChip({ status, labels }) {
  const key = (status || 'draft').toLowerCase()
  const style = STATUS_STYLES[key] || STATUS_STYLES.draft
  const text = labels?.[key] || status

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${style}`}
    >
      {text}
    </span>
  )
}

export function HorizontalTimeline({ status, labels }) {
  const stages = [
    { key: 'filed', label: labels.filed },
    { key: 'in_progress', label: labels.in_progress },
    { key: 'resolved', label: labels.resolved },
  ]
  const doneCount =
    status === 'resolved' ? 3 : status === 'in_progress' ? 2 : status === 'filed' ? 1 : 0

  return (
    <ol className="grid grid-cols-3 gap-2">
      {stages.map((stage, idx) => {
        const isDone = idx < doneCount
        const isConnectorDone = idx < doneCount - 1
        return (
          <li key={stage.key} className="relative flex min-w-0 flex-col items-center text-center">
            {idx < stages.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-1/2 top-4 h-0.5 w-full ${
                  isConnectorDone ? 'bg-emerald-400/70' : 'bg-indigo-400/25'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-colors ${
                isDone
                  ? 'border-emerald-300 bg-emerald-400 text-slate-950 shadow-sm shadow-emerald-500/30'
                  : 'border-indigo-400/35 bg-slate-900 text-slate-400'
              }`}
            >
              {isDone ? (
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                idx + 1
              )}
            </span>
            <span
              className={`mt-2 truncate text-xs font-semibold ${
                isDone ? 'text-emerald-200' : 'text-slate-400'
              }`}
            >
              {stage.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
