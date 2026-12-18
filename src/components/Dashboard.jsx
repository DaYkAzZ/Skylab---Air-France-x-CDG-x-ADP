import { useState } from 'react'
import { Fragment } from 'react'
import { LEVELS, TRACKS, trackForJobs } from '../data/lessons.js'
import { BADGES, DAILY_GOAL, rankFor, isUnlocked, destinationFor } from '../lib/store.js'
import { Pictogram, Flap, Stripes } from './ui.jsx'
import { Brand } from './Landing.jsx'

// Hangar : les missions s'affichent comme un tableau des départs.
export default function Dashboard({ state, onStart, onHome, onSignup }) {
  const [trackId, setTrackId] = useState(() => trackForJobs(state.profile?.jobs))
  const track = TRACKS.find((t) => t.id === trackId)
  const rank = rankFor(state.xp)
  const today = new Date().toISOString().slice(0, 10)
  const daily = state.dailyXp.date === today ? state.dailyXp.xp : 0
  const name = state.profile?.firstName
  const nextIdx = track.units.findIndex((u, i) => !state.units[u.id] && isUnlocked(state, track.id, i))

  return (
    <div className="dash">
      <header className="topbar" data-theme="night">
        <Brand onClick={onHome} />
        <div className="top-stats">
          <span className="stat-chip" title="Série de jours">
            <Pictogram name="calendar_month" />
            <b className="mono">{state.streak.count}</b>
            <small>J</small>
          </span>
          <span className="stat-chip" title="Expérience totale">
            <Pictogram name="bolt" />
            <b className="mono">{state.xp}</b>
            <small>XP</small>
          </span>
          <span className="stat-chip" title={rank.title}>
            <Stripes count={rank.stripes} />
          </span>
        </div>
      </header>

      <div className="dash-body">
        <main className="dash-main">
          <span className="caps-label">Hangar</span>
          <h1 className="hello">{name ? `Bonjour ${name}.` : 'Bienvenue à bord.'}</h1>
          <p className="muted">
            Choisis ton métier, puis ton niveau. Les missions se jouent en anglais, comme en poste : l'aide en français reste
            disponible sur chaque question.
          </p>

          {TRACKS.length > 1 && (
          <div className="tabs tabs-jobs" role="tablist">
            {TRACKS.map((t) => {
              const done = t.units.filter((u) => state.units[u.id]).length
              return (
                <button key={t.id} role="tab" aria-selected={t.id === trackId} className={`tab ${t.id === trackId ? 'active' : ''}`} onClick={() => setTrackId(t.id)}>
                  <Pictogram name={t.icon} tile tone={t.id === trackId ? 'yellow' : 'navy'} />
                  <span>
                    <b>{t.titleFr}</b>
                    <small className="mono">
                      {t.title} · {done}/{t.units.length}
                    </small>
                  </span>
                </button>
              )
            })}
          </div>
          )}

          <div className="departures" data-theme="night">
            <div className="dep-head">
              <span className="dep-title">
                <Pictogram name="flight_takeoff" /> Départs <em>Departures</em>
              </span>
              <span className="mono muted dep-sub">CDG · {track.title.toUpperCase()}</span>
            </div>
            <div className="dep-cols caps-label">
              <span className="dep-flight">Vol</span>
              <span className="dep-dest" title="Destination">Dest.</span>
              <span>Mission</span>
              <span className="dep-gate">Porte</span>
              <span>Statut</span>
            </div>
            {track.units.map((u, i) => {
              const unlocked = isUnlocked(state, track.id, i)
              const rec = state.units[u.id]
              const status = rec ? ['LANDED', 'white'] : i === nextIdx ? ['BOARDING', 'green'] : unlocked ? ['ON TIME', 'yellow'] : ['GATE CLOSED', 'red']
              const newLevel = i === 0 || track.units[i - 1].level !== u.level
              return (
                <Fragment key={u.id}>
                {newLevel && (
                  <div className="dep-level">
                    <span className="level-tag">{LEVELS[u.level]?.label}</span>
                    <b>{LEVELS[u.level]?.name}</b>
                    <small>{LEVELS[u.level]?.fr}</small>
                  </div>
                )}
                <button className={`dep-row ${unlocked ? '' : 'locked'} ${i === nextIdx ? 'next' : ''}`} disabled={!unlocked} onClick={() => onStart(u.id)}>
                  <Flap className="dep-flight" text={`SKY${TRACKS.indexOf(track) + 1}0${i + 1}`} tone="yellow" />
                  <Flap className="dep-dest" text={destinationFor(u.id)} />
                  <span className="dep-mission">
                    <Pictogram name={u.icon} />
                    <span>
                      {u.title}
                      <small className="dep-desc">{u.desc}</small>
                      {rec && (
                        <span className="dep-stars">
                          {[1, 2, 3].map((n) => (
                            <span key={n} className={n <= rec.stars ? 'on' : ''} />
                          ))}
                        </span>
                      )}
                    </span>
                  </span>
                  <Flap className="dep-gate" text={`${String.fromCharCode(66 + (i % 4))}${12 + i * 7}`} />
                  <Flap className="dep-status" text={status[0]} tone={status[1]} />
                </button>
                </Fragment>
              )
            })}
          </div>
        </main>

        <aside className="dash-side">
          <div className="card rank-card">
            <span className="caps-label">Grade · Rank</span>
            <div className="rank-head">
              <Stripes count={rank.stripes} />
              <b>{rank.title}</b>
            </div>
            <div className="bar">
              <div className="bar-fill" style={{ width: `${rank.progress * 100}%` }} />
            </div>
            <small className="muted">{rank.next ? `${rank.next.xp - state.xp} XP avant « ${rank.next.title} »` : 'Grade maximum atteint.'}</small>
          </div>

          <div className="card goal-card">
            <span className="caps-label">Objectif du jour · Daily goal</span>
            <div className="goal-line">
              <b className="mono">
                {daily}/{DAILY_GOAL}
              </b>
              <small>XP</small>
            </div>
            <div className="bar">
              <div className="bar-fill" style={{ width: `${Math.min(1, daily / DAILY_GOAL) * 100}%` }} />
            </div>
          </div>

          <div className="card">
            <span className="caps-label">Écussons · Badges</span>
            <div className="badges">
              {BADGES.map((b) => {
                const has = state.badges.includes(b.id)
                return (
                  <div key={b.id} className={`badge ${has ? 'has' : ''}`} title={b.desc}>
                    <Pictogram name={b.icon} tile tone={has ? 'navy' : 'plain'} />
                    <small>{b.title}</small>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="card onsite-card">
            <span className="caps-label">En présentiel · On site</span>
            <div className="onsite-head">
              <Pictogram name="apartment" tile tone="yellow" />
              <b>Cours à Paris-CDG</b>
            </div>
            <small className="muted">
              Le programme comprend des cours sur place, à l'aéroport Paris-Charles de Gaulle. Les dates te sont communiquées une
              fois ta candidature validée.
            </small>
          </div>

          <div className="card status-card">
            <span className="caps-label">Mon programme</span>
            {state.profile ? (
              <>
                <div className="status-pill ok">
                  <Pictogram name="check_circle" /> Candidature envoyée
                </div>
                <small className="muted">
                  Métier visé : {state.profile.jobs?.join(', ') || '—'}
                  <br />
                  Niveau déclaré : <span className="mono">{state.profile.level}</span>
                </small>
              </>
            ) : (
              <>
                <small className="muted">Mode découverte. Inscris-toi pour rejoindre le programme.</small>
                <button className="btn btn-primary sm" onClick={onSignup}>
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
