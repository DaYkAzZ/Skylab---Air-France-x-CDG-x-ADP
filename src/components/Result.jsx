import { useEffect, useState } from 'react'
import { sfx } from '../lib/audio.js'
import { Pictogram, Stripes } from './ui.jsx'

// Écran de résultat : une carte d'embarquement avec talon détachable.
export default function Result({ unit, dest, stats, summary, onExit, onNext }) {
  const [shown, setShown] = useState(0)
  const [xp, setXp] = useState(0)

  useEffect(() => {
    const timers = [1, 2, 3].map((n) =>
      setTimeout(() => {
        if (n <= summary.stars) {
          setShown(n)
          sfx.ding()
        }
      }, 300 + n * 380),
    )
    let raf
    const t0 = performance.now()
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1200)
      setXp(Math.round(summary.xpGain * k))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      timers.forEach(clearTimeout)
      cancelAnimationFrame(raf)
    }
  }, [summary])

  return (
    <div className="overlay">
      <div className="pass">
        <div className="pass-main">
          <div className="pass-head">
            <span className="caps-label">Boarding pass · Carte d'embarquement</span>
            <span className="status-pill ok">LANDED</span>
          </div>
          <div className="pass-route">
            <div>
              <span className="caps-label">From</span>
              <b>CDG</b>
            </div>
            <Pictogram name="flight" />
            <div>
              <span className="caps-label">To</span>
              <b>{dest}</b>
            </div>
          </div>
          <h2>Mission accomplie</h2>
          <p className="muted">{unit.title}</p>

          <div className="stars" aria-label={`${summary.stars} étoiles sur 3`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={`star ${n <= shown ? 'on' : ''}`}>
                <Pictogram name="star" />
              </span>
            ))}
          </div>

          <div className="pass-fields">
            <div>
              <span className="caps-label">XP</span>
              <b className="mono">+{xp}</b>
            </div>
            <div>
              <span className="caps-label">Précision</span>
              <b className="mono">{Math.round(summary.accuracy * 100)}%</b>
            </div>
            <div>
              <span className="caps-label">Combo max</span>
              <b className="mono">{stats.maxCombo}</b>
            </div>
          </div>

          {summary.levelUp && (
            <div className="levelup">
              <Stripes count={summary.levelUp.stripes} />
              <div>
                <span className="caps-label">Promotion · Niveau {summary.levelUp.level}</span>
                <b>{summary.levelUp.title}</b>
              </div>
            </div>
          )}

          {summary.newBadges.length > 0 && (
            <div className="new-badges">
              {summary.newBadges.map((b) => (
                <span key={b.id} className="badge-pill">
                  <Pictogram name={b.icon} /> {b.title}
                </span>
              ))}
            </div>
          )}

          <div className="row">
            <button className="btn btn-outline" onClick={onExit}>
              Retour au hangar
            </button>
            {onNext && (
              <button className="btn btn-primary" onClick={onNext}>
                Mission suivante
              </button>
            )}
          </div>
        </div>
        <div className="pass-stub">
          <span className="caps-label">Flight</span>
          <b className="mono">SKY{unit.track === 'english' ? 1 : 2}0X</b>
          <span className="caps-label">Gate</span>
          <b className="mono">K42</b>
          <span className="caps-label">Seat</span>
          <b className="mono">4A</b>
          <div className="barcode" />
        </div>
      </div>
    </div>
  )
}
