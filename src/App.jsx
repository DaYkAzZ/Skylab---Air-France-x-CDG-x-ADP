import { useState } from 'react'
import Landing from './components/Landing.jsx'
import Signup from './components/Signup.jsx'
import Dashboard from './components/Dashboard.jsx'
import Lesson from './components/Lesson.jsx'
import { useProgress } from './lib/store.js'
import { findUnit, TRACKS, trackForJobs } from './data/lessons.js'
import Feedback from './components/Feedback.jsx'

// Lien direct vers une mission : /?unit=en-checkin (utilisé par la page de comparaison 2.5D / 3D).
// ?embed masque l'outil de retour quand l'app est affichée dans un cadre.
const params = new URLSearchParams(location.search)
const deepUnit = findUnit(params.get('unit'))?.id ?? null
const embedded = params.has('embed')

export default function App() {
  const { state, saveProfile, completeUnit } = useProgress()
  const [view, setView] = useState(deepUnit ? 'lesson' : state.profile ? 'dashboard' : 'landing')
  const [unitId, setUnitId] = useState(deepUnit)
  const [runKey, setRunKey] = useState(0)
  const [toast, setToast] = useState(null)

  const start = (id) => {
    setUnitId(id)
    setRunKey((k) => k + 1)
    setView('lesson')
  }

  const nextUnitOf = (id) => {
    for (const t of TRACKS) {
      const i = t.units.findIndex((u) => u.id === id)
      if (i >= 0) return t.units[i + 1]?.id
    }
  }

  const showToast = (text) => {
    setToast(text)
    setTimeout(() => setToast(null), 4000)
  }

  return (
    <>
      {view === 'landing' && (
        <Landing
          hasAccount={!!state.profile}
          onSignup={() => setView('signup')}
          onDemo={() => start('ps-welcome')}
          onTry={start}
          onDashboard={() => setView('dashboard')}
        />
      )}
      {view === 'signup' && (
        <Signup
          onCancel={() => setView('landing')}
          onDone={(profile) => {
            saveProfile(profile)
            setView('dashboard')
            const first = TRACKS.find((t) => t.id === trackForJobs(profile.jobs)).units[0]
            showToast(`Candidature envoyée, ${profile.firstName}. Ta première mission t'attend : ${first.title}.`)
          }}
        />
      )}
      {view === 'dashboard' && (
        <Dashboard state={state} onStart={start} onHome={() => setView('landing')} onSignup={() => setView('signup')} />
      )}
      {view === 'lesson' && unitId && (
        <Lesson
          key={runKey}
          unit={{ ...findUnit(unitId) }}
          onExit={() => setView('dashboard')}
          onRetry={() => start(unitId)}
          onComplete={completeUnit}
          onNext={nextUnitOf(unitId) ? () => start(nextUnitOf(unitId)) : null}
        />
      )}
      {toast && <div className="toast">{toast}</div>}
      {!embedded && <Feedback view={view} />}
    </>
  )
}
