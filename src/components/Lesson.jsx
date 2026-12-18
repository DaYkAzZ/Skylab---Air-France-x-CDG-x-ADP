import { useEffect, useRef, useState } from 'react'
import { LEVELS, sceneFor } from '../data/lessons.js'
import Question, { isCorrect, correctText } from './Question.jsx'
import Result from './Result.jsx'
import { Pictogram } from './ui.jsx'
import { sfx } from '../lib/audio.js'
import { destinationFor } from '../lib/store.js'
import Scene2D from './Scene2D.jsx'

const LIVES = 3

// Feedback in English (immersion), per job scene
const SCENE_TEXT = {
  flight: { ok: ['Roger, well copied!', 'Readback correct.', 'Check! All green.'], ko: ['MAYDAY MAYDAY!', 'Engine fire!', 'Loss of control!'] },
  terminal: { ok: ['Bag checked in.', 'Happy passenger!', 'Boarding pass printed!'], ko: ['The suitcase burst open!', 'Alarm at the counter!', 'The passenger is lost…'] },
  security: { ok: ['Bag cleared.', 'Passenger cleared!', 'Screening OK!'], ko: ['Security alarm!', 'Bag search needed!', 'Checkpoint blocked!'] },
  ramp: { ok: ['Perfect loading!', 'Bag in the hold.', 'Ramp copies!'], ko: ['Cart tipped over!', 'FOD on the apron!', 'Cones hit!'] },
  cabin: { ok: ['Perfect service!', 'Happy passengers!', 'Well done, crew!'], ko: ['Severe turbulence!', 'Oxygen masks down!', 'Overhead bin open!'] },
}
const FINISH_BANNER = {
  flight: (d) => `Final approach into ${d}…`,
  terminal: (d) => `Now boarding · flight to ${d}`,
  security: (d) => `Now boarding · flight to ${d}`,
  ramp: () => 'Pushback approved · have a good flight!',
  cabin: (d) => `Welcome to ${d}!`,
}

export default function Lesson({ unit, onExit, onComplete, onNext, onRetry }) {
  const total = unit.questions.length
  const [queue, setQueue] = useState(() => unit.questions.map((_, i) => i))
  const [value, setValue] = useState(null)
  const [status, setStatus] = useState('answering') // answering | feedback | landing | failing | result | failed
  const [lastOk, setLastOk] = useState(null)
  const [lives, setLives] = useState(LIVES)
  const [combo, setCombo] = useState(0)
  const [stats, setStats] = useState({ correct: 0, mistakes: 0, maxCombo: 0 })
  const [event, setEvent] = useState(null)
  const [pop, setPop] = useState(null)
  const [summary, setSummary] = useState(null)
  const [line, setLine] = useState('')
  const evId = useRef(0)
  const dest = destinationFor(unit.id)

  const q = unit.questions[queue[0]]
  const lastScene = useRef(sceneFor(unit, q))
  if (q) lastScene.current = sceneFor(unit, q)
  // scène affichée : celle de la question, puis celle de la mission pour le final
  const scene = status === 'landing' || status === 'result' ? sceneFor(unit) : lastScene.current
  const fire = (type, sc = scene) => setEvent({ type, scene: sc, id: ++evId.current })

  const check = () => {
    if (value == null || status !== 'answering') return
    const ok = isCorrect(q, value)
    setLastOk(ok)
    setLine(pick(ok ? SCENE_TEXT[scene].ok : SCENE_TEXT[scene].ko))
    setStatus('feedback')
    if (ok) {
      sfx.correct()
      const c = combo + 1
      setCombo(c)
      setStats((s) => ({ ...s, correct: s.correct + 1, maxCombo: Math.max(s.maxCombo, c) }))
      setPop({ id: evId.current + 1, text: `+10 XP${c >= 3 ? ` · x${c}` : ''}` })
      fire('correct')
    } else {
      sfx.wrong()
      setCombo(0)
      setStats((s) => ({ ...s, mistakes: s.mistakes + 1 }))
      const left = lives - 1
      setLives(left)
      if (left <= 0) {
        fire('fail')
        setStatus('failing')
        setTimeout(() => setStatus('failed'), 3200)
      } else fire('wrong')
    }
  }

  const next = () => {
    if (status !== 'feedback') return
    const [head, ...rest] = queue
    const newQueue = lastOk ? rest : [...rest, head] // une erreur repasse en fin de file
    setValue(null)
    if (newQueue.length === 0) {
      setQueue(newQueue)
      setStatus('landing')
      fire('land', sceneFor(unit))
      setTimeout(() => {
        sfx.win()
        const sum = onComplete({
          unitId: unit.id,
          total,
          correct: total,
          mistakes: stats.mistakes,
          maxCombo: stats.maxCombo,
          crashes: LIVES - lives,
        })
        setSummary(sum)
        setStatus('result')
      }, 5200)
      return
    }
    setQueue(newQueue)
    setStatus('answering')
  }

  // Raccourcis clavier : 1-4 pour choisir, Entrée pour valider / continuer
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.repeat) return
      e.preventDefault() // évite le « clic » natif du bouton focalisé
      status === 'feedback' ? next() : check()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const progress = stats.correct / total
  const crashing = status === 'failing' || (status === 'feedback' && !lastOk)

  return (
    <div className="lesson" data-theme="night">
      <Scene2D className="scene" scene={scene} event={event} />
      <div className="scene-wipe" key={'w' + scene} />
      {crashing && <div className="mayday" key={"m" + event?.id} />}

      <header className="lesson-top">
        <button className="icon-btn" onClick={onExit} title="Leave the mission">
          <Pictogram name="close" />
        </button>
        <div className="route">
          <span className="iata">CDG</span>
          <div className="route-bar">
            <div className="route-fill" style={{ width: `${progress * 100}%` }} />
            <div className="route-plane" style={{ left: `${progress * 100}%` }}>
              <Pictogram name="flight" />
            </div>
          </div>
          <span className="iata">{dest}</span>
        </div>
        <div className="lives" title="Lives left">
          {Array.from({ length: LIVES }).map((_, i) => (
            <span key={i} className={i < lives ? 'life' : 'life lost'}>
              <Pictogram name="flight" />
            </span>
          ))}
        </div>
      </header>

      {combo >= 2 && (status === 'answering' || status === 'feedback') && (
        <div className="combo" key={"c" + combo}>
          <Pictogram name="local_fire_department" /> Combo x{combo}
        </div>
      )}
      {pop && lastOk && status === 'feedback' && (
        <div className="xp-pop" key={"x" + pop.id}>
          {pop.text}
        </div>
      )}

      {(status === 'answering' || status === 'feedback') && q && (
        <div className="lesson-panel">
          <div className="unit-chip">
            <Pictogram name={unit.icon} /> {unit.title}
            <span className="level-tag">{LEVELS[unit.level]?.label}</span>
          </div>
          <Question key={queue.length + '-' + queue[0]} q={q} locked={status !== 'answering'} onChange={setValue} />
        </div>
      )}

      {status === 'answering' && (
        <footer className="lesson-foot">
          <button className="btn btn-primary big" disabled={value == null} onClick={check}>
            Check
          </button>
        </footer>
      )}

      {status === 'feedback' && (
        <footer className={`lesson-foot feedback ${lastOk ? 'ok' : 'ko'}`}>
          <div className="fb-text">
            <strong>{line}</strong>
            {!lastOk && (
              <div>
                Correct answer: <b>{correctText(q)}</b>
              </div>
            )}
            <div className="explain">{q.explain}</div>
          </div>
          <button className={`btn big ${lastOk ? 'btn-ok' : 'btn-primary'}`} onClick={next}>
            Continue
          </button>
        </footer>
      )}

      {status === 'landing' && <div className="banner">{FINISH_BANNER[sceneFor(unit)](dest)}</div>}

      {status === 'result' && summary && (
        <Result unit={unit} dest={dest} stats={stats} summary={summary} onExit={onExit} onNext={onNext} />
      )}

      {status === 'failed' && (
        <div className="overlay">
          <div className="card result-card fail">
            <Pictogram name="warning" tile tone="red" size={40} />
            <h2>Mission failed</h2>
            <p>No lives left. Mistakes are part of the training: every one is a lesson. Questions you missed come back at the end of the mission.</p>
            <div className="row">
              <button className="btn btn-outline" onClick={onExit}>
                Back to the hangar
              </button>
              <button className="btn btn-primary" onClick={onRetry}>
                Try again
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const pick = (a) => a[Math.floor(Math.random() * a.length)]
