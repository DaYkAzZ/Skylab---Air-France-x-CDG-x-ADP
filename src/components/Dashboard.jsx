import { useState } from 'react'
import { TRACKS } from '../data/lessons.js'
import { BADGES, DAILY_GOAL, rankFor, isUnlocked, destinationFor } from '../lib/store.js'

export default function Dashboard({ state, onStart, onHome, onSignup }) {
  const [trackId, setTrackId] = useState('english')
  const track = TRACKS.find((t) => t.id === trackId)
  const rank = rankFor(state.xp)
  const today = new Date().toISOString().slice(0, 10)
  const daily = state.dailyXp.date === today ? state.dailyXp.xp : 0
  const name = state.profile?.firstName

  // première mission non terminée et débloquée = « prochaine étape »
  const nextIdx = track.units.findIndex((u, i) => !state.units[u.id] && isUnlocked(state, track.id, i))

  return (
    <div className="dash">
      <header className="topbar">
        <button className="logo" onClick={onHome}>
          <span className="logo-mark">✈</span> SkyLab <em>English</em>
        </button>
        <div className="top-stats">
          <span className="pill" title="Série de jours">
            📆 {state.streak.count} j
          </span>
          <span className="pill" title="Expérience totale">
            ⚡ {state.xp} XP
          </span>
          <span className="pill rank-pill" title="Grade">
            {rank.icon} Niv. {rank.level}
          </span>
        </div>
      </header>

      <div className="dash-body">
        <main className="dash-main">
          <h1 className="hello">{name ? `Bonjour ${name} 👋` : 'Bienvenue à bord 👋'}</h1>
          <p className="muted">Chaque mission est un vol au départ de Paris-CDG. Répondez juste pour garder vos avions en l'air.</p>

          <div className="tabs">
            {TRACKS.map((t) => {
              const done = t.units.filter((u) => state.units[u.id]).length
              return (
                <button
                  key={t.id}
                  className={`tab ${t.id === trackId ? 'active' : ''}`}
                  style={{ '--c': t.color }}
                  onClick={() => setTrackId(t.id)}
                >
                  <span className="tab-icon">{t.icon}</span>
                  <span>
                    <b>{t.title}</b>
                    <small>
                      {done}/{t.units.length} missions
                    </small>
                  </span>
                </button>
              )
            })}
          </div>

          <div className="path" style={{ '--c': track.color }}>
            {track.units.map((u, i) => {
              const unlocked = isUnlocked(state, track.id, i)
              const rec = state.units[u.id]
              const offset = [0, 90, 130, 90, 0, -90, -130, -90][i % 8]
              return (
                <div key={u.id} className="path-row" style={{ '--o': offset }}>
                  <button
                    className={`node ${unlocked ? '' : 'locked'} ${rec ? 'done' : ''} ${i === nextIdx ? 'next' : ''}`}
                    disabled={!unlocked}
                    onClick={() => onStart(u.id)}
                  >
                    <span className="node-icon">{unlocked ? u.icon : '🔒'}</span>
                    {i === nextIdx && <span className="node-tag">DÉCOLLER</span>}
                  </button>
                  <div className="node-info">
                    <b>{u.title}</b>
                    <small>
                      CDG → {destinationFor(u.id)} · {u.questions.length} questions
                    </small>
                    <div className="mini-stars">
                      {[1, 2, 3].map((n) => (
                        <span key={n} className={rec && n <= rec.stars ? 'on' : ''}>
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })}
            <div className="path-end">🏁 Plus de missions bientôt…</div>
          </div>
        </main>

        <aside className="dash-side">
          <div className="card rank-card">
            <div className="rank-head">
              <span className="rank-icon">{rank.icon}</span>
              <div>
                <small>Grade actuel</small>
                <b>{rank.title}</b>
              </div>
            </div>
            <div className="bar">
              <div className="bar-fill" style={{ width: `${rank.progress * 100}%` }} />
            </div>
            <small className="muted">
              {rank.next ? `${rank.next.xp - state.xp} XP avant « ${rank.next.title} »` : 'Grade maximum atteint !'}
            </small>
          </div>

          <div className="card goal-card">
            <Ring value={Math.min(1, daily / DAILY_GOAL)} />
            <div>
              <b>Objectif du jour</b>
              <small className="muted">
                {daily}/{DAILY_GOAL} XP
              </small>
            </div>
          </div>

          <div className="card">
            <b>Badges</b>
            <div className="badges">
              {BADGES.map((b) => {
                const has = state.badges.includes(b.id)
                return (
                  <div key={b.id} className={`badge ${has ? 'has' : ''}`} title={`${b.title} — ${b.desc}`}>
                    <span>{b.icon}</span>
                    <small>{b.title}</small>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card status-card">
            <b>Mon programme</b>
            {state.profile ? (
              <>
                <div className="status">
                  <span className="dot" /> Candidature envoyée
                </div>
                <small className="muted">
                  Métier visé : {state.profile.jobs?.join(', ') || '—'}
                  <br />
                  Niveau déclaré : {state.profile.level}
                </small>
              </>
            ) : (
              <>
                <small className="muted">Vous vous entraînez en mode découverte. Inscrivez-vous pour rejoindre le programme.</small>
                <button className="btn primary sm" onClick={onSignup}>
                  Rejoindre le programme
                </button>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}

function Ring({ value }) {
  const r = 22
  const c = 2 * Math.PI * r
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" className="ring">
      <circle cx="28" cy="28" r={r} className="ring-bg" />
      <circle cx="28" cy="28" r={r} className="ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - value)} />
      <text x="28" y="33" textAnchor="middle">
        {value >= 1 ? '✓' : '🎯'}
      </text>
    </svg>
  )
}
