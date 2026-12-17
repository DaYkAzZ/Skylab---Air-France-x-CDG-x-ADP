import { useEffect, useState } from 'react'
import { sfx } from '../lib/audio.js'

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
      <div className="card result-card">
        <div className="boarding">
          <span>CDG</span>
          <span className="dash">— ✈ —</span>
          <span>{dest}</span>
        </div>
        <h2>Atterrissage réussi !</h2>
        <p className="muted">
          {unit.icon} {unit.title}
        </p>

        <div className="stars">
          {[1, 2, 3].map((n) => (
            <span key={n} className={`star ${n <= shown ? 'on' : ''}`}>
              ★
            </span>
          ))}
        </div>

        <div className="stat-grid">
          <div className="stat">
            <b>+{xp}</b>
            <span>XP</span>
          </div>
          <div className="stat">
            <b>{Math.round(summary.accuracy * 100)}%</b>
            <span>Précision</span>
          </div>
          <div className="stat">
            <b>🔥 {stats.maxCombo}</b>
            <span>Meilleur combo</span>
          </div>
        </div>

        {summary.levelUp && (
          <div className="levelup">
            <div className="lu-icon">{summary.levelUp.icon}</div>
            <div>
              <div className="lu-label">Promotion ! Niveau {summary.levelUp.level}</div>
              <div className="lu-title">{summary.levelUp.title}</div>
            </div>
          </div>
        )}

        {summary.newBadges.length > 0 && (
          <div className="new-badges">
            {summary.newBadges.map((b) => (
              <div key={b.id} className="badge-pill">
                <span>{b.icon}</span> {b.title}
              </div>
            ))}
          </div>
        )}

        <div className="row">
          <button className="btn ghost" onClick={onExit}>
            Retour au hangar
          </button>
          {onNext && (
            <button className="btn primary" onClick={onNext}>
              Mission suivante →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
