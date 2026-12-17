import { lazy, Suspense } from 'react'

const SceneHost = lazy(() => import('../three/SceneHost.jsx'))

const JOBS = [
  { icon: '🧳', title: 'Agent·e d\'escale', text: 'Enregistrement, embarquement, accueil des passagers du monde entier.' },
  { icon: '🦺', title: 'Agent·e de piste', text: 'Chargement, guidage, pushback : la coordination se fait en anglais.' },
  { icon: '🛂', title: 'Agent·e de sûreté', text: 'Filtrage, consignes, gestion des situations sensibles.' },
  { icon: '🧑‍✈️', title: 'PNC / Hôtesse · Steward', text: 'Annonces, sécurité cabine, relation client à bord.' },
  { icon: '🛩️', title: 'Pilote', text: 'Phraséologie OACI et niveau 4 d\'anglais aéronautique requis.' },
  { icon: '🔧', title: 'Technicien·ne maintenance', text: 'Documentation technique et manuels constructeurs en anglais.' },
]

export default function Landing({ onSignup, onDemo, hasAccount, onDashboard }) {
  return (
    <div className="landing">
      <section className="hero">
        <Suspense fallback={<div className="hero-scene scene-fallback" />}>
          <SceneHost className="hero-scene" mode="hero" scene="flight" />
        </Suspense>
        <div className="hero-overlay" />
        <nav className="hero-nav">
          <div className="logo">
            <span className="logo-mark">✈</span> SkyLab <em>English</em>
          </div>
          <div className="row">
            {hasAccount ? (
              <button className="btn primary sm" onClick={onDashboard}>
                Mon hangar →
              </button>
            ) : (
              <button className="btn glass sm" onClick={onSignup}>
                S'inscrire
              </button>
            )}
          </div>
        </nav>
        <div className="hero-content">
          <div className="eyebrow">Programme d'accès aux métiers de l'aérien · Paris-CDG</div>
          <h1>
            Ton anglais
            <br />
            <span className="grad">prêt au décollage.</span>
          </h1>
          <p>
            Le lab d'e-learning gamifié pour les jeunes qui visent les métiers de l'aéroport et de l'aviation. Anglais
            opérationnel, physique du vol, missions en 3D : une bonne réponse et ton avion part en tonneau, une erreur et
            c'est le crash.
          </p>
          <div className="row">
            <button className="btn primary big" onClick={onSignup}>
              Rejoindre le programme
            </button>
            <button className="btn glass big" onClick={onDemo}>
              ▶ Essayer une mission
            </button>
          </div>
          <div className="partners">
            En partenariat avec <b>Groupe ADP</b> · <b>Paris-Charles de Gaulle</b> · <b>Air France</b>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Comment ça marche ?</h2>
        <div className="steps">
          <div className="card step">
            <span className="step-n">01</span>
            <h3>Inscris-toi</h3>
            <p>Dis-nous quel métier te fait rêver et ton niveau d'anglais. Ta candidature rejoint le programme.</p>
          </div>
          <div className="card step">
            <span className="step-n">02</span>
            <h3>Pilote tes missions</h3>
            <p>Des vols courts de 6 questions : QCM, écoute de messages radio, phrases à reconstruire.</p>
          </div>
          <div className="card step">
            <span className="step-n">03</span>
            <h3>Monte en grade</h3>
            <p>Gagne de l'XP, débloque des badges et passe de Passager à Commandant de bord.</p>
          </div>
        </div>
      </section>

      <section className="section">
        <h2>Les métiers visés</h2>
        <div className="jobs">
          {JOBS.map((j) => (
            <div key={j.title} className="card job">
              <span className="job-icon">{j.icon}</span>
              <h3>{j.title}</h3>
              <p>{j.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section cta">
        <div className="card cta-card">
          <h2>Prêt·e pour l'embarquement ?</h2>
          <p>Gratuit, accessible sur mobile et ordinateur, à ton rythme.</p>
          <button className="btn primary big" onClick={onSignup}>
            Je m'inscris
          </button>
        </div>
      </section>

      <footer className="foot">SkyLab English · Prototype v0.1</footer>
    </div>
  )
}
