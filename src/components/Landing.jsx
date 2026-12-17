import { lazy, Suspense } from 'react'
import { Pictogram, Flap, Partners } from './ui.jsx'

const SceneHost = lazy(() => import('../three/SceneHost.jsx'))

const JOBS = [
  { icon: 'luggage', title: 'Agent·e d\'escale', en: 'Ground agent', text: 'Enregistrement, embarquement, accueil des passagers du monde entier.' },
  { icon: 'engineering', title: 'Agent·e de piste', en: 'Ramp agent', text: 'Chargement, guidage, repoussage : la coordination se fait en anglais.' },
  { icon: 'security', title: 'Agent·e de sûreté', en: 'Security officer', text: 'Inspection filtrage, consignes, gestion des situations sensibles.' },
  { icon: 'airline_seat_recline_normal', title: 'PNC', en: 'Cabin crew', text: 'Annonces, sécurité cabine, relation client à bord.' },
  { icon: 'flight', title: 'Pilote', en: 'Pilot', text: 'Phraséologie OACI et niveau 4 d\'anglais aéronautique requis.' },
  { icon: 'cell_tower', title: 'Contrôleur·se aérien', en: 'Air traffic controller', text: 'Clairances, collationnement, gestion du trafic en anglais.' },
  { icon: 'build', title: 'Maintenance', en: 'Aircraft technician', text: 'Documentation technique et manuels constructeurs en anglais.' },
]

const STEPS = [
  ['01', 'CHECK-IN', 'Inscris-toi', 'Ton métier visé, ton niveau d\'anglais : ta candidature rejoint le programme.'],
  ['02', 'BOARDING', 'Pilote tes missions', 'Des vols de 6 questions : QCM, messages radio à écouter, phrases à reconstruire.'],
  ['03', 'TAKE-OFF', 'Monte en grade', 'Gagne de l\'XP et tes galons, de Passager à Commandant de bord.'],
  ['04', 'ON SITE', 'Rejoins les cours à CDG', 'Le programme se poursuit en présentiel, sur place à l\'aéroport Paris-Charles de Gaulle.'],
]

export default function Landing({ onSignup, onDemo, hasAccount, onDashboard }) {
  return (
    <div className="landing">
      <section className="hero" data-theme="night">
        <Suspense fallback={<div className="hero-scene scene-fallback" />}>
          <SceneHost className="hero-scene" mode="hero" scene="flight" />
        </Suspense>
        <div className="hero-overlay" />
        <nav className="hero-nav">
          <Brand />
          {hasAccount ? (
            <button className="btn btn-secondary sm" onClick={onDashboard}>
              Mon hangar
            </button>
          ) : (
            <button className="btn btn-outline sm" onClick={onSignup}>
              S'inscrire
            </button>
          )}
        </nav>
        <div className="hero-content">
          <div className="sign-tag">
            <Pictogram name="flight_takeoff" />
            <span>Départs · Programme métiers de l'aérien</span>
          </div>
          <h1>
            Ton anglais,
            <br />
            prêt au décollage.
          </h1>
          <p>
            Le lab d'anglais des jeunes qui visent l'aéroport et l'aviation : des missions en ligne dans les vrais lieux du
            métier, du comptoir d'enregistrement à la cabine, et des cours en présentiel à Paris-CDG.
          </p>
          <div className="row">
            <button className="btn btn-primary big" onClick={onSignup}>
              Rejoindre le programme
            </button>
            <button className="btn btn-outline big" onClick={onDemo}>
              Essayer une mission
            </button>
          </div>
        </div>
        <div className="hero-board">
          <div className="board-row">
            <Flap text="SKY101" tone="yellow" />
            <Flap text="CDG → JFK" />
            <Flap text="BOARDING" tone="green" />
          </div>
        </div>
      </section>

      <Partners />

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
        <header className="section-head">
          <span className="caps-label">Careers / Métiers</span>
          <h2>Les métiers visés</h2>
        </header>
        <div className="jobs">
          {JOBS.map((j) => (
            <div key={j.title} className="card job">
              <Pictogram name={j.icon} tile />
              <div>
                <h3>{j.title}</h3>
                <span className="caps-label">{j.en}</span>
                <p>{j.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="cta-band" data-theme="night">
          <div>
            <span className="caps-label">Last call / Dernier appel</span>
            <h2>Prêt·e pour l'embarquement ?</h2>
            <p>Gratuit, sur mobile et ordinateur, à ton rythme.</p>
          </div>
          <button className="btn btn-primary big" onClick={onSignup}>
            Je m'inscris
          </button>
        </div>
      </section>

      <footer className="foot">
        <Brand small />
        <span className="mono">PROTOTYPE v0.3</span>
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
