import { useState } from 'react'
import Done from './components/Done.jsx'
import Intake from './components/Intake.jsx'
import NavBar from './components/NavBar.jsx'
import Officer from './components/Officer.jsx'
import Review from './components/Review.jsx'
import Track from './components/Track.jsx'
import { TRANSLATIONS } from './i18n.js'

function FileProgressDots({ activeStep, labels }) {
  return (
    <nav aria-label="File progress" className="flex items-center justify-center gap-2 pb-1">
      {labels.map((label, index) => {
        const stepNum = index + 1
        const isCurrent = stepNum === activeStep
        const isDone = stepNum < activeStep
        return (
          <div key={label} className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                isCurrent
                  ? 'text-cyan-300'
                  : isDone
                    ? 'text-emerald-300'
                    : 'text-slate-500'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition-all ${
                  isCurrent
                    ? 'w-5 bg-cyan-400 shadow-sm shadow-cyan-400/50'
                    : isDone
                      ? 'bg-emerald-400'
                      : 'bg-slate-600'
                }`}
              />
              <span>{label}</span>
            </span>
            {index < labels.length - 1 && (
              <span aria-hidden="true" className="h-px w-4 bg-indigo-400/25" />
            )}
          </div>
        )
      })}
    </nav>
  )
}

function App() {
  const [lang, setLang] = useState('en')
  const [activeTab, setActiveTab] = useState('file') // 'file' | 'track' | 'officer'
  const [fileStep, setFileStep] = useState(1) // 1: Describe | 2: Review | 3: Done
  const [grievance, setGrievance] = useState(null)
  const [recentFiled, setRecentFiled] = useState([])
  const [trackState, setTrackState] = useState({
    key: 0,
    grievance: null,
    query: '',
  })

  const t = TRANSLATIONS[lang]

  const handleUnderstand = (result) => {
    setGrievance(result)
    setFileStep(2)
  }

  const handleApproved = (filedResult) => {
    setGrievance(filedResult)
    setRecentFiled((prev) => {
      const filtered = prev.filter((item) => item.tracking_id !== filedResult.tracking_id)
      return [filedResult, ...filtered]
    })
    setFileStep(3)
  }

  const handleFileAnother = () => {
    setGrievance(null)
    setFileStep(1)
    setActiveTab('file')
  }

  const handleOpenTrackWithGrievance = (filedItem) => {
    setTrackState((prev) => ({
      key: prev.key + 1,
      grievance: filedItem,
      query: filedItem?.tracking_id || '',
    }))
    setActiveTab('track')
  }

  const handleOpenTrackByQuery = (trackingId) => {
    setTrackState((prev) => ({
      key: prev.key + 1,
      grievance: null,
      query: trackingId || '',
    }))
    setActiveTab('track')
  }

  const handleSelectTab = (tab) => {
    if (tab === 'track' && activeTab !== 'track') {
      setTrackState((prev) => ({
        key: prev.key + 1,
        grievance: null,
        query: '',
      }))
    }
    setActiveTab(tab)
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <NavBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        t={t.nav}
        brandTitle={t.brandTitle}
      />

      <main className="mx-auto flex w-full max-w-3xl min-w-0 flex-1 flex-col gap-5 px-4 pt-5 pb-24 sm:px-6 sm:pt-7 sm:pb-8">
        {activeTab === 'file' && (
          <>
            <FileProgressDots activeStep={fileStep} labels={t.fileSteps} />
            {fileStep === 1 && <Intake onUnderstand={handleUnderstand} t={t.intake} />}
            {fileStep === 2 && (
              <Review
                grievance={grievance}
                onApproved={handleApproved}
                onTrackDuplicate={handleOpenTrackByQuery}
                onStartAgain={handleFileAnother}
                onBack={() => setFileStep(1)}
                t={t.review}
                urgencyLabels={t.urgency}
              />
            )}
            {fileStep === 3 && (
              <Done
                grievance={grievance}
                onTrack={handleOpenTrackWithGrievance}
                onFileAnother={handleFileAnother}
                t={t.done}
                timelineLabels={t.timeline}
                urgencyLabels={t.urgency}
              />
            )}
          </>
        )}

        {activeTab === 'track' && (
          <Track
            key={trackState.key}
            initialGrievance={trackState.grievance}
            initialQuery={trackState.query}
            recentGrievances={recentFiled}
            t={t.track}
            timelineLabels={t.timeline}
            urgencyLabels={t.urgency}
            statusLabels={t.statuses}
          />
        )}

        {activeTab === 'officer' && (
          <Officer
            t={t.officer}
            urgencyLabels={t.urgency}
            statusLabels={t.statuses}
          />
        )}
      </main>

      <footer className="mx-auto flex w-full max-w-4xl flex-col items-center justify-between gap-1 border-t border-indigo-400/15 px-4 pt-4 pb-20 text-center text-[11px] text-slate-400 sm:flex-row sm:px-6 sm:pb-5">
        <span>{t.footer.scope}</span>
        <span>{t.footer.credits}</span>
      </footer>
    </div>
  )
}

export default App
