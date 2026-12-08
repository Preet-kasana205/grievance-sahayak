const TAB_ITEMS = [
  { id: 'file', icon: 'file' },
  { id: 'track', icon: 'track' },
  { id: 'officer', icon: 'officer' },
]

function TabIcon({ id, className = 'h-5 w-5' }) {
  if (id === 'track') {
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
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
    )
  }

  if (id === 'officer') {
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
        <path d="M3 3v18h18" />
        <path d="M7 16v-4" />
        <path d="M12 16V8" />
        <path d="M17 16v-7" />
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
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </svg>
  )
}

/**
 * Slim sticky top bar (desktop tabs + EN/HI toggle) and mobile bottom tab bar.
 */
function NavBar({ activeTab, onSelectTab, lang, onToggleLang, t, brandTitle }) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-indigo-400/20 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Logo + Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('file')}
            className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-xl text-left transition-opacity hover:opacity-90 active:scale-[0.99]"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/45 bg-cyan-400/15 text-cyan-300 shadow-sm shadow-cyan-500/20"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <span className="truncate text-base font-bold tracking-tight text-white sm:text-lg">
              {brandTitle}
            </span>
          </button>

          {/* Desktop Centre/Right Tabs */}
          <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
            {TAB_ITEMS.map((item) => {
              const isActive = activeTab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all active:scale-[0.98] ${
                    isActive
                      ? 'border border-cyan-400/50 bg-cyan-400/15 text-cyan-200 shadow-sm shadow-cyan-500/15'
                      : 'border border-transparent text-slate-300 hover:bg-slate-900/70 hover:text-white'
                  }`}
                >
                  <TabIcon id={item.id} className="h-4 w-4" />
                  <span>{t[item.id]}</span>
                </button>
              )
            })}
          </nav>

          {/* Far Right: EN / हिं Toggle */}
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.switchLang}
            title={t.switchLang}
            className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-indigo-400/35 bg-slate-900/80 p-1 text-xs font-bold transition-colors hover:border-cyan-400/60 active:scale-[0.98]"
          >
            <span
              className={`rounded-full px-2.5 py-1 transition-colors ${
                lang === 'en' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              EN
            </span>
            <span
              className={`rounded-full px-2.5 py-1 transition-colors ${
                lang === 'hi' ? 'bg-cyan-400 text-slate-950' : 'text-slate-300'
              }`}
            >
              हिं
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-indigo-400/25 bg-slate-950/92 backdrop-blur-md sm:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1 px-2 py-1.5">
          {TAB_ITEMS.map((item) => {
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-xs font-bold transition-colors active:scale-[0.98] ${
                  isActive
                    ? 'bg-cyan-400/15 text-cyan-300'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <TabIcon id={item.id} className="h-5 w-5" />
                <span>{t[item.id]}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}

export default NavBar
