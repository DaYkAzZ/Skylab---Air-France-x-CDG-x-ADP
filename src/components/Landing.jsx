import { useEffect, useState } from 'react'
import { Pictogram, Partners } from './ui.jsx'
import Scene2D from './Scene2D.jsx'
import { TRACKS } from '../data/lessons.js'

// Métiers montrés dans le hero : la scène 2.5D, la phrase d'anglais du métier et le tableau changent ensemble.
const SPOTLIGHT = [
  { id: 'passenger', icon: 'luggage', label: 'Escale', place: 'le comptoir', scene: 'terminal', flight: 'SKY101', where: 'HALL 2E', who: 'Agent·e d\'escale', line: 'May I see your passport, please?' },
  { id: 'security', icon: 'security', label: 'Sûreté', place: 'la sûreté', scene: 'security' },
  { id: 'ramp', icon: 'engineering', label: 'Piste', place: 'la piste', scene: 'ramp' },
  { id: 'cabin', icon: 'airline_seat_recline_normal', label: 'Cabine', place: 'la cabine', scene: 'cabin' },
  { id: 'flightdeck', icon: 'flight', label: 'Cockpit', place: 'le cockpit', scene: 'flight' },
  { id: 'career', icon: 'badge', label: 'Recrutement', place: "l'entretien", scene: 'terminal' },
]

// Tableau des métiers de l'aéroport. `track` = parcours jouable ; sans `track`, parcours à venir.
// Exigences d'anglais : voir docs/audit-formations-air-france.md.
const BOARD = [
  { track: 'passenger', code: 'ESC', job: "Agent·e d'escale", en: 'Passenger service agent', need: 'B1 → B2' },
  { track: 'security', code: 'SUR', job: 'Agent·e de sûreté', en: 'Security officer', need: 'Bases → B2' },
  { track: 'ramp', code: 'PST', job: 'Agent·e de piste', en: 'Ramp agent', need: 'Apprécié' },
  { track: 'cabin', code: 'PNC', job: 'Hôtesse, steward', en: 'Cabin crew', need: 'B2 oral' },
  { track: 'flightdeck', code: 'PLT', job: 'Pilote, contrôleur·se', en: 'Pilot · ATC', need: 'OACI 4 → 5' },
  { track: 'career', code: 'RCT', job: 'Décrocher le poste', en: 'Get the job', need: 'Entretien' },
  { code: 'MNT', job: 'Maintenance aéronautique', en: 'Aircraft technician', need: 'Doc. technique' },
  { code: 'FRT', job: 'Agent·e de fret', en: 'Cargo agent', need: 'À préciser' },
  { code: 'PMR', job: 'Assistance PMR', en: 'Assistance agent', need: 'À préciser' },
  { code: 'INF', job: 'Accueil & information', en: 'Information desk', need: 'À préciser' },
  { code: 'TRC', job: 'Coordination avion', en: 'Turnaround coordinator', need: 'À préciser' },
]

const STEPS = [
  ['01', 'CHECK-IN', 'Choisis ton métier', 'Escale, sûreté, piste, cabine, cockpit : ton parcours démarre dans ton futur lieu de travail.'],
  ['02', 'BOARDING', "Parle l'anglais du terrain", 'Des passagers pressés, des collègues à la radio, des accents du monde entier : tu réponds comme en poste.'],
  ['03', 'TAKE-OFF', 'Monte en grade', "Du niveau A2 au B2, jusqu'à l'entretien d'embauche en anglais."],
  ['04', 'ON SITE', 'Rejoins les cours à CDG', 'Le programme se poursuit en présentiel, à Paris-Charles de Gaulle.'],
]

const ROTATE_MS = 5500

export default function Landing({ onSignup, onDemo, onTry, hasAccount, onDashboard }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const spot = SPOTLIGHT[i]

  useEffect(() => {
    if (paused || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => setI((n) => (n + 1) % SPOTLIGHT.length), ROTATE_MS)
    return () => clearTimeout(t)
  }, [i, paused])

  const tracks = Object.fromEntries(TRACKS.map((t) => [t.id, t]))
  const units = TRACKS.reduce((n, t) => n + t.units.length, 0)
  const questions = TRACKS.reduce((n, t) => n + t.units.reduce((m, u) => m + u.questions.length, 0), 0)
  const tryTrack = (id) => (onTry ? onTry(tracks[id].units[0].id) : onDemo())

  return (
    <div className="landing">
      <section className="hero" data-theme="night">
        <div className="hero-scenes" key={spot.id}>
          <Scene2D className="hero-scene" scene={spot.scene} livery="partner" />
        </div>
        <div className="hero-overlay" />
        <nav className="hero-nav">
          <Brand />
          {hasAccount ? (
            <button className="btn btn-secondary sm" onClick={onDashboard}>
              Mon hangar
            </button>
          ) : (
            <button className="btn btn-secondary sm" onClick={onSignup}>
              S'inscrire
            </button>
          )}
        </nav>

        <div className="hero-content">
          <h1>
            Ton anglais,
            <br />
            prêt pour <span className="hero-place" key={spot.id}>{spot.place}.</span>
          </h1>
          <p>Comptoir, sûreté, piste, cabine, cockpit : entraîne-toi à l'anglais de ton futur métier, puis rejoins les cours à Paris-CDG.</p>
          <div className="row">
            <button className="btn btn-primary big" onClick={onSignup}>
              Rejoindre le programme
            </button>
            <button className="btn btn-outline big" onClick={() => tryTrack(spot.id)}>
              Essayer : {spot.label}
            </button>
          </div>
          <div className="hero-jobs" role="tablist" aria-label="Métiers" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            {SPOTLIGHT.map((s, n) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={n === i}
                className={`hero-job ${n === i ? 'on' : ''}`}
                onClick={() => setI(n)}
                style={{ '--rotate': `${ROTATE_MS}ms` }}
              >
                {s.label}
                {n === i && !paused && <i className="hero-job-bar" />}
              </button>
            ))}
          </div>
        </div>
      </section>

      <Partners />

      <section className="section">
        <header className="section-head">
          <span className="caps-label">Departures / Les métiers</span>
          <h2>Un aéroport, des dizaines de métiers</h2>
          <p className="section-lead">
            Six parcours ouverts, {units} missions, {questions} situations en anglais. Choisis ta porte.
          </p>
        </header>
        <div className="jobs-board" data-theme="night">
          {BOARD.filter((b) => b.track).map((b) => {
            const t = tracks[b.track]
            return (
              <button key={b.code} className="jb-row" onClick={() => tryTrack(b.track)}>
                <span className="mono jb-code">{b.code}</span>
                <span className="jb-job">
                  <b>{b.job}</b>
                  <small>{b.en}</small>
                </span>
                <span className="mono jb-need">{b.need}</span>
                <span className="jb-go mono"><span className="jb-go-txt">EMBARQUEMENT </span>→</span>
              </button>
            )
          })}
        </div>
        <p className="jobs-soon">
          <span className="caps-label">Bientôt</span>
          {BOARD.filter((b) => !b.track).map((b) => b.job).join(' · ')}
        </p>
      </section>

      <section className="section">
        <header className="section-head">
          <span className="caps-label">How it works / Comment ça marche</span>
          <h2>Quatre étapes jusqu'à la porte</h2>
        </header>
        <div className="steps">
          {STEPS.map(([n, code, title, text]) => (
            <div key={n} className="card step">
              <div className="step-top">
                <span className="mono step-n">{n}</span>
                <span className="caps-label">{code}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="cta-band" data-theme="night">
          <div>
            <span className="caps-label">Last call / Dernier appel</span>
            <h2>Ton métier t'attend à Roissy.</h2>
            <p>Gratuit, sur mobile et ordinateur, à ton rythme.</p>
          </div>
          <button className="btn btn-primary big" onClick={onSignup}>
            Je m'inscris
          </button>
        </div>
      </section>

      <footer className="foot">
        <Brand small />
        <span className="mono">PROTOTYPE v0.6</span>
      </footer>
    </div>
  )
}

export function Brand({ small = false, onClick }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag className={`brand ${small ? 'small' : ''}`} onClick={onClick}>
      <span className="brand-mark">
        <Pictogram name="flight" />
      </span>
      <span className="brand-name">
        SKYLAB<em>ENGLISH</em>
      </span>
    </Tag>
  )
}
