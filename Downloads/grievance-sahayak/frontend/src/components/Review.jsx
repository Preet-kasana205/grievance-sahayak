import { useEffect, useState } from 'react'
import { apiRequest, copyToClipboard } from '../api.js'
import { DepartmentIcon, UrgencyChip } from '../ui.jsx'

/**
 * File > Review: combined classification summary, duplicate alert, Hindi draft
 * with hi-IN Listen control, and Approve & File / Reject human gate.
 */
function Review({
  grievance,
  onApproved,
  onTrackDuplicate,
  onStartAgain,
  onBack,
  t,
  urgencyLabels,
}) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speechNotice, setSpeechNotice] = useState('')
  const [copiedDup, setCopiedDup] = useState(false)
  const [submittingAction, setSubmittingAction] = useState(null) // 'approve' | 'reject' | null
  const [rejected, setRejected] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  useEffect(() => {
    if (!copiedDup) return undefined
    const timer = setTimeout(() => setCopiedDup(false), 2000)
    return () => clearTimeout(timer)
  }, [copiedDup])

  if (!grievance) return null

  const isDuplicate = grievance.status === 'duplicate'
  const duplicateTrackingId = grievance.duplicate_of || grievance.id
  const sthanFallback = grievance.draft_hindi?.match(/Sthan:\s*(.+?)\.\s*Shikayat:/i)?.[1]
  const rawLocation = grievance.location !== undefined ? grievance.location : sthanFallback
  const displayLocation = rawLocation?.trim() || t.noLocation

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
  }

  const handleListen = () => {
    setSpeechNotice('')

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice(t.speechUnsupported)
      return
    }

    if (isSpeaking) {
      stopSpeech()
      return
    }

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(grievance.draft_hindi || '')
    utterance.lang = 'hi-IN'
    utterance.rate = 0.95
    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => {
      setIsSpeaking(false)
      setSpeechNotice(t.speechUnsupported)
    }

    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  const handleCopyDup = async () => {
    const ok = await copyToClipboard(duplicateTrackingId)
    if (ok) setCopiedDup(true)
  }

  const handleApprove = async () => {
    setError('')
    stopSpeech()
    setSubmittingAction('approve')

    try {
      const data = await apiRequest(`/grievances/${grievance.id}/approve`, {
        method: 'POST',
      })
      if (onApproved) {
        onApproved({
          ...data,
          location: data?.location ?? displayLocation,
        })
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : '')
    } finally {
      setSubmittingAction(null)
    }
  }

  const handleReject = async () => {
    setError('')
    stopSpeech()
    setSubmittingAction('reject')

    try {
      await apiRequest(`/grievances/${grievance.id}/reject`, {
        method: 'POST',
      })
      setRejected(true)
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : '')
    } finally {
      setSubmittingAction(null)
    }
  }

  if (rejected) {
    return (
      <section
        aria-labelledby="rejected-heading"
        className="animate-screen-enter flex min-w-0 flex-col items-center gap-5 rounded-2xl border border-indigo-400/30 bg-slate-950/60 p-6 text-center shadow-xl shadow-indigo-950/40 backdrop-blur-md sm:p-8"
      >
        <span
          aria-hidden="true"
          className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/15 text-rose-200"
        >
          <svg
            className="h-7 w-7"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </span>
        <div className="flex flex-col gap-1">
          <h2 id="rejected-heading" className="text-xl font-bold text-white sm:text-2xl">
            {t.rejectedTitle}
          </h2>
          <p className="text-sm text-slate-300">{t.rejectedHelper}</p>
        </div>
        <button
          type="button"
          onClick={onStartAgain}
          className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-cyan-300/60 bg-cyan-400 px-6 py-3 text-base font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-300 active:scale-[0.99] sm:w-auto sm:min-w-[200px]"
        >
          {t.startAgain}
        </button>
      </section>
    )
  }

  const isBusy = submittingAction !== null

  return (
    <section
      aria-labelledby="review-dept-heading"
      className="animate-screen-enter flex min-w-0 flex-col gap-4"
    >
      {/* Top Department Card */}
      <div className="rounded-2xl border border-cyan-400/40 bg-slate-950/60 p-4 shadow-xl shadow-indigo-950/40 backdrop-blur-md sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/45 bg-cyan-400/15 text-cyan-300 shadow-sm shadow-cyan-500/20">
              <DepartmentIcon department={grievance.department} className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                {t.department}
              </p>
              <h2
                id="review-dept-heading"
                className="truncate text-xl font-bold text-white sm:text-2xl"
              >
                {grievance.department}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <UrgencyChip urgency={grievance.urgency} labels={urgencyLabels} />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/35 bg-slate-900/80 px-3 py-1 text-xs font-semibold text-slate-200">
              <svg
                className="h-3.5 w-3.5 text-cyan-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span className="max-w-[180px] truncate">{displayLocation}</span>
            </span>
          </div>
        </div>

        {/* Duplicate Status */}
        <div className="mt-4">
          {isDuplicate ? (
            <div
              role="alert"
              className="flex flex-col gap-3 rounded-2xl border border-amber-400/55 bg-amber-500/15 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <svg
                  className="h-5 w-5 shrink-0 text-amber-300"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <path d="M12 9v4" />
                  <path d="M12 17h.01" />
                </svg>
                <p className="min-w-0 break-all text-sm font-bold text-amber-100">
                  {t.duplicateLabel}{' '}
                  <span className="font-mono text-cyan-300">{duplicateTrackingId}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyDup}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-amber-300/50 bg-slate-950/60 px-3.5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-cyan-300 hover:text-white active:scale-[0.98]"
                >
                  {copiedDup ? t.copied : t.copy}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech()
                    onTrackDuplicate(duplicateTrackingId)
                  }}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-cyan-300/60 bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-300 active:scale-[0.98]"
                >
                  {t.trackIt}
                </button>
              </div>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
              <svg
                className="h-3.5 w-3.5 text-emerald-300"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
              {t.noDuplicate}
            </span>
          )}
        </div>
      </div>

      {/* Hindi Draft Card */}
      <div className="rounded-2xl border border-purple-400/35 bg-slate-950/60 p-4 shadow-xl shadow-indigo-950/40 backdrop-blur-md sm:p-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            {t.draftLabel}
          </span>
          <button
            type="button"
            onClick={handleListen}
            disabled={isBusy}
            aria-pressed={isSpeaking}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition-all active:scale-[0.98] ${
              isSpeaking
                ? 'border-cyan-300 bg-cyan-400/20 text-white'
                : 'border-cyan-400/45 bg-cyan-400/10 text-cyan-200 hover:border-cyan-300 hover:bg-cyan-400/20 hover:text-white'
            } disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <svg
              className={`h-4 w-4 ${isSpeaking ? 'animate-pulse text-cyan-300' : 'text-cyan-300'}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            {isSpeaking ? t.stop : t.listen}
          </button>
        </div>

        <p className="break-words rounded-xl border border-indigo-400/25 bg-slate-900/70 p-4 text-sm leading-relaxed text-white sm:text-base">
          {grievance.draft_hindi}
        </p>

        {speechNotice && (
          <p
            role="status"
            className="mt-3 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
          >
            {speechNotice}
          </p>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      {/* Actions */}
      {isDuplicate ? (
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <button
            type="button"
            onClick={() => {
              stopSpeech()
              onStartAgain()
            }}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-indigo-400/40 bg-slate-900/70 px-6 py-3 text-sm font-bold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white active:scale-[0.99] sm:w-auto"
          >
            {t.startAgain}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleApprove}
              disabled={isBusy}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border border-emerald-400/70 bg-emerald-500 px-6 py-3 text-base font-bold text-slate-950 shadow-lg shadow-emerald-950/50 transition-all hover:bg-emerald-400 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submittingAction === 'approve' ? t.approving : t.approve}
            </button>

            <button
              type="button"
              onClick={handleReject}
              disabled={isBusy}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl border-2 border-rose-400/60 bg-transparent px-6 py-3 text-base font-bold text-rose-200 transition-all hover:border-rose-300 hover:bg-rose-500/15 hover:text-white active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submittingAction === 'reject' ? t.rejecting : t.reject}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-cyan-200/85">{t.gateLine}</p>
            {onBack && (
              <button
                type="button"
                onClick={() => {
                  stopSpeech()
                  onBack()
                }}
                disabled={isBusy}
                className="min-h-[44px] px-2 text-xs font-semibold text-slate-400 transition-colors hover:text-cyan-300 disabled:opacity-50"
              >
                ← {t.back}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default Review
