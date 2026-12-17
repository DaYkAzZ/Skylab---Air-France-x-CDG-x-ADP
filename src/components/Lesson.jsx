import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { sceneFor } from '../data/lessons.js'
import Question, { isCorrect, correctText } from './Question.jsx'
import Result from './Result.jsx'
import { Pictogram } from './ui.jsx'
import { sfx } from '../lib/audio.js'
import { destinationFor } from '../lib/store.js'

const LIVES = 3
// Le moteur 3D est chargé à la demande (bundle séparé).
const SceneHost = lazy(() => import('../three/SceneHost.jsx'))

// Textes de feedback et bannière de fin propres à chaque scène métier
const SCENE_TEXT = {
  flight: { ok: ['Roger, bien reçu !', 'Cap maintenu, commandant !', 'Check ! Tout est vert.'], ko: ['MAYDAY MAYDAY !', 'Moteur en feu !', 'Perte de contrôle !'] },
  forces: { ok: ['Forces équilibrées !', 'Portance parfaite !', 'Newton approuve.'], ko: ['Décrochage ! (stall)', 'Portance perdue !', 'Vrille !'] },
  terminal: { ok: ['Bagage enregistré.', 'Passager ravi !', 'Carte d\'embarquement imprimée !'], ko: ['Valise éventrée !', 'Alarme au comptoir !', 'Le passager est perdu…'] },
  security: { ok: ['Bagage contrôlé.', 'Passage autorisé !', 'Filtrage OK !'], ko: ['Alarme sûreté !', 'Bagage à fouiller !', 'Contrôle bloqué !'] },
  ramp: { ok: ['Placement parfait !', 'Bagage en soute.', 'Bien reçu, la piste !'], ko: ['Chariot renversé !', 'FOD sur le tarmac !', 'Cônes percutés !'] },
  cabin: { ok: ['Service impeccable !', 'Passagers ravis !', 'Bravo, l\'équipage !'], ko: ['Turbulences sévères !', 'Masques à oxygène !', 'Coffre ouvert !'] },
}
const FINISH_BANNER = {
  flight: (d) => `Approche finale sur ${d}…`,
  forces: (d) => `Approche finale sur ${d}…`,
  terminal: (d) => `Embarquement immédiat · vol pour ${d}`,
  security: (d) => `Embarquement immédiat · vol pour ${d}`,
  ramp: () => 'Repoussage autorisé · bon vol !',
  cabin: (d) => `Bienvenue à ${d} !`,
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
      <Suspense fallback={<div className="scene scene-fallback" />}>
        <SceneHost className="scene" scene={scene} event={event} accent={unit.trackColor} dest={dest} />
      </Suspense>
      <div className="scene-wipe" key={'w' + scene} />
      {scene === 'forces' && (
        <div className="forces-legend">
          <span style={{ color: '#4ade80' }}>↑ Portance · Lift</span>
          <span style={{ color: '#fb923c' }}>↓ Poids · Weight</span>
          <span style={{ color: '#60a5fa' }}>→ Poussée · Thrust</span>
          <span style={{ color: '#f87171' }}>← Traînée · Drag</span>
        </div>
      )}
      {crashing && <div className="mayday" key={"m" + event?.id} />}

      <header className="lesson-top">
        <button className="icon-btn" onClick={onExit} title="Quitter la mission">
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
        <div className="lives" title="Avions restants">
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
          </div>
          <Question key={queue.length + '-' + queue[0]} q={q} locked={status !== 'answering'} onChange={setValue} />
        </div>
      )}

      {status === 'answering' && (
        <footer className="lesson-foot">
          <button className="btn btn-primary big" disabled={value == null} onClick={check}>
            Vérifier
          </button>
        </footer>
      )}

      {status === 'feedback' && (
        <footer className={`lesson-foot feedback ${lastOk ? 'ok' : 'ko'}`}>
          <div className="fb-text">
            <strong>{line}</strong>
            {!lastOk && (
              <div>
                Bonne réponse : <b>{correctText(q)}</b>
              </div>
            )}
            <div className="explain">{q.explain}</div>
          </div>
          <button className={`btn big ${lastOk ? 'btn-ok' : 'btn-primary'}`} onClick={next}>
            Continuer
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
            <h2>Mission échouée</h2>
            <p>Plus aucun avion disponible. Les erreurs font partie de l'entraînement : chaque crash est une leçon !</p>
            <div className="row">
              <button className="btn btn-outline" onClick={onExit}>
                Retour au hangar
              </button>
              <button className="btn btn-primary" onClick={onRetry}>
                Réessayer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const pick = (a) => a[Math.floor(Math.random() * a.length)]
