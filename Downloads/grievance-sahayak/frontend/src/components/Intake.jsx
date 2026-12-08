import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api.js'

const EXAMPLE_LOCATION = 'Raj Nagar, Ghaziabad'

const EXAMPLES = [
  {
    key: 'Kachra',
    text: 'Mere area me 3 din se kachra nahi uthaya gaya, badbu aa rahi hai',
  },
  {
    key: 'Bijli',
    text: 'Mere area me 2 din se bijli nahi aa rahi, transformer kharab hai',
  },
  {
    key: 'Paani',
    text: 'Nal me paani nahi aa raha, 3 din se pipeline leak hai',
  },
  {
    key: 'Voter',
    text: 'Mera voter ID card nahi bana, Form 6 bhara tha',
  },
]

function getSpeechRecognition() {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition || window.webkitSpeechRecognition || null
}

function ExampleIcon({ kind }) {
  if (kind === 'Bijli') {
    return (
      <svg
        className="h-4 w-4 text-amber-300"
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
  if (kind === 'Paani') {
    return (
      <svg
        className="h-4 w-4 text-cyan-300"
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
  if (kind === 'Voter') {
    return (
      <svg
        className="h-4 w-4 text-purple-300"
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
  return (
    <svg
      className="h-4 w-4 text-emerald-300"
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

/**
 * File > Describe: voice-first grievance capture (hi-IN Web Speech API),
 * textarea + location input, 4 quick sample chips, and Continue button.
 */
function Intake({ onUnderstand, t }) {
  const [text, setText] = useState('')
  const [location, setLocation] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [speechNotice, setSpeechNotice] = useState('')

  const recognitionRef = useRef(null)
  const speechSupported = Boolean(getSpeechRecognition())

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null
        recognitionRef.current.onerror = null
        recognitionRef.current.onend = null
        recognitionRef.current.stop()
      }
    }
  }, [])

  const handleExampleClick = (example) => {
    setText(example.text)
    setLocation(EXAMPLE_LOCATION)
    setError('')
    setSpeechNotice('')
  }

  const handleToggleMic = () => {
    setSpeechNotice('')
    setError('')

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop()
      return
    }

    const SpeechRecognition = getSpeechRecognition()
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.lang = 'hi-IN'
    recognition.interimResults = false
    recognition.maxAlternatives = 1

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? '')
        .join(' ')
        .trim()

      if (transcript) {
        setText((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript))
      }
    }

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setSpeechNotice(t.speechDenied)
      } else if (event.error !== 'aborted') {
        setSpeechNotice(t.speechError)
      }
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
      recognitionRef.current = null
    }

    recognitionRef.current = recognition
    setIsListening(true)
    recognition.start()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const trimmedText = text.trim()
    if (trimmedText.length < 3) {
      setError(t.minCharsError)
      return
    }

    const payload = {
      text: trimmedText,
      location: location.trim() || null,
    }

    setIsLoading(true)
    try {
      const data = await apiRequest('/grievances', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (onUnderstand) {
        onUnderstand({
          ...data,
          location: data?.location ?? payload.location,
        })
      }
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : '')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section
      aria-labelledby="intake-heading"
      className="animate-screen-enter flex min-w-0 flex-col gap-5"
    >
      {/* Hero */}
      <div className="flex flex-col items-center gap-3 text-center">
        <h1
          id="intake-heading"
          className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
        >
          {t.title}
        </h1>
        <p className="text-sm text-slate-300">{t.helper}</p>

        {speechSupported ? (
          <div className="mt-2 flex flex-col items-center gap-2">
            <div className="relative flex items-center justify-center">
              {isListening && (
                <span
                  aria-hidden="true"
                  className="animate-mic-ripple absolute h-20 w-20 rounded-full border-2 border-cyan-400"
                />
              )}
              <button
                type="button"
                onClick={handleToggleMic}
                disabled={isLoading}
                aria-pressed={isListening}
                aria-label={isListening ? t.micListening : t.micTap}
                className={`relative flex h-20 w-20 items-center justify-center rounded-full border-2 transition-all active:scale-95 ${
                  isListening
                    ? 'border-rose-400 bg-rose-500/25 text-rose-200 shadow-lg shadow-rose-500/30'
                    : 'border-cyan-400/70 bg-cyan-400/15 text-cyan-200 shadow-lg shadow-cyan-500/20 hover:border-cyan-300 hover:bg-cyan-400/25 hover:text-white'
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <svg
                  className="h-8 w-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              </button>
            </div>
            <span className="text-xs font-semibold text-cyan-300">
              {isListening ? t.micListening : t.micTap}
            </span>
          </div>
        ) : (
          <p className="rounded-full border border-indigo-400/30 bg-slate-900/70 px-3.5 py-1.5 text-xs font-medium text-slate-300">
            {t.typingWorks}
          </p>
        )}

        {speechNotice && (
          <p
            role="status"
            className="rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-200"
          >
            {speechNotice}
          </p>
        )}
      </div>

      {/* Main Card Form */}
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-2xl border border-indigo-400/30 bg-slate-950/60 p-4 shadow-xl shadow-indigo-950/40 backdrop-blur-md sm:p-6"
      >
        {/* 4 Quick Example Chips */}
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((example) => {
            const isSelected = text.trim() === example.text
            return (
              <button
                key={example.key}
                type="button"
                disabled={isLoading}
                onClick={() => handleExampleClick(example)}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all active:scale-[0.98] sm:text-sm ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-400/20 text-white shadow-sm shadow-cyan-500/20'
                    : 'border-purple-400/35 bg-purple-500/10 text-purple-100 hover:border-cyan-400/60 hover:bg-cyan-400/10 hover:text-white'
                } disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <ExampleIcon kind={example.key} />
                <span>{t.chips[example.key] || example.key}</span>
              </button>
            )
          })}
        </div>

        {/* Complaint Textarea */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="grievance-text" className="text-xs font-bold uppercase tracking-wider text-slate-300">
            {t.textLabel}
          </label>
          <textarea
            id="grievance-text"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
            placeholder={t.textPlaceholder}
            className="min-h-[120px] w-full resize-y rounded-xl border border-indigo-400/35 bg-slate-900/75 px-4 py-3 text-sm text-white placeholder-slate-400 outline-none transition-colors focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
          />
        </div>

        {/* Location Input */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="grievance-location" className="text-xs font-bold uppercase tracking-wider text-slate-300">
            {t.locationLabel}
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-cyan-300/80"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </span>
            <input
              id="grievance-location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={isLoading}
              placeholder={t.locationPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-indigo-400/35 bg-slate-900/75 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 outline-none transition-colors focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60 sm:text-base"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-400/45 bg-rose-500/15 px-4 py-3 text-sm text-rose-200"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-300/60 bg-cyan-400 px-6 py-3 text-base font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition-all hover:bg-cyan-300 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <svg
                className="h-4 w-4 animate-spin text-slate-950"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
                />
              </svg>
              {t.submitting}
            </>
          ) : (
            t.submit
          )}
        </button>
      </form>
    </section>
  )
}

export default Intake
