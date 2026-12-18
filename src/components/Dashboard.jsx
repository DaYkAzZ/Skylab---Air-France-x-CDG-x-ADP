import { useMemo, useState } from 'react'
import { LEVELS, TRACKS, trackForJobs } from '../data/lessons.js'
import { BADGES, DAILY_GOAL, rankFor, isUnlocked, destinationFor } from '../lib/store.js'
import { Pictogram, Stripes } from './ui.jsx'
import HangarScene from './HangarScene.jsx'
import { Brand } from './Landing.jsx'

const STAMP = { done: 'DONE', next: 'READY', open: 'OPEN', locked: 'LOCKED' }

// Hangar : une scène 2.5D par baie (= un métier), puis les ordres de mission de la baie choisie.
export default function Dashboard({ state, onStart, onHome, onSignup }) {
  const [trackId, setTrackId] = useState(() => trackForJobs(state.profile?.jobs))
  const idx = Math.max(0, TRACKS.findIndex((t) => t.id === trackId))
  const track = TRACKS[idx]
  const rank = rankFor(state.xp)
  const today = new Date().toISOString().slice(0, 10)
  const daily = state.dailyXp.date === today ? state.dailyXp.xp : 0
  const name = state.profile?.firstName
  const nextIdx = track.units.findIndex((u, i) => !state.units[u.id] && isUnlocked(state, track.id, i))
  const code = (i) => String(i + 1).padStart(2, '0')
  const doneOf = (t) => t.units.filter((u) => state.units[u.id]).length
  const bays = useMemo(
    () => TRACKS.map((t, i) => ({ id: t.id, code: code(i), name: t.titleFr, sub: t.title.toUpperCase(), done: doneOf(t), total: t.units.length })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.units],
  )
  const select = (i) => setTrackId(TRACKS[(i + TRACKS.length) % TRACKS.length].id)
  const onKey = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const n = (idx + (e.key === 'ArrowRight' ? 1 : -1) + TRACKS.length) % TRACKS.length
      select(n)
      e.currentTarget.querySelectorAll('[role=tab]')[n]?.focus()
    }
  }

  // Missions groupées par niveau, dans l'ordre du parcours.
  const groups = []
  track.units.forEach((u, i) => {
    if (!groups.length || groups.at(-1).level !== u.level) groups.push({ level: u.level, items: [] })
    groups.at(-1).items.push({ u, i })
  })

  return (
    <div className="dash hangar" data-theme="night">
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

      <section className="hg-stage">
        <HangarScene bays={bays} active={idx} />
        <div className="hg-head">
          <span className="caps-label">Hangar SkyLab · Paris-CDG</span>
          <h1 className="hello">{name ? `Bonjour ${name}.` : 'Bienvenue au hangar.'}</h1>
          <p>Une baie par métier. Choisis la tienne, puis ta mission : tout se joue en anglais, l'aide en français reste là.</p>
        </div>
        <button className="hg-arrow prev" onClick={() => select(idx - 1)} aria-label="Baie précédente">
          <Pictogram name="chevron_left" />
        </button>
        <button className="hg-arrow next" onClick={() => select(idx + 1)} aria-label="Baie suivante">
          <Pictogram name="chevron_right" />
        </button>
      </section>

      <nav className="hg-bays" role="tablist" aria-label="Baies du hangar (métiers)" onKeyDown={onKey}>
        {TRACKS.map((t, i) => {
          const done = doneOf(t)
          const on = i === idx
          return (
            <button key={t.id} role="tab" aria-selected={on} tabIndex={on ? 0 : -1} className={`hg-bay ${on ? 'on' : ''}`} onClick={() => select(i)}>
              <span className="hg-bay-code mono">{code(i)}</span>
              <span className="hg-bay-txt">
                <b>{t.titleFr}</b>
                <small>
                  {t.title} · {done}/{t.units.length}
                </small>
              </span>
              <span className="hg-bay-bar" style={{ '--p': done / t.units.length }} />
            </button>
          )
        })}
      </nav>

      <div className="dash-body">
        <main className="dash-main">
          <div className="wo-head">
            <Pictogram name={track.icon} tile tone="yellow" />
            <div>
              <span className="caps-label">Baie {code(idx)} · Ordres de mission</span>
              <h2>
                {track.titleFr} <em>{track.title}</em>
              </h2>
            </div>
            <span className="wo-count mono">
              {doneOf(track)}/{track.units.length}
            </span>
          </div>

          <div className="wo-levels" key={track.id}>
            {groups.map(({ level, items }) => (
              <section className="wo-level" key={level}>
                <div className="wo-level-head">
                  <span className="level-tag">{LEVELS[level]?.label}</span>
                  <b>{LEVELS[level]?.name}</b>
                  <small>{LEVELS[level]?.fr}</small>
                </div>
                <div className="wo-grid">
                  {items.map(({ u, i }) => {
                    const unlocked = isUnlocked(state, track.id, i)
                    const rec = state.units[u.id]
                    const st = rec ? 'done' : i === nextIdx ? 'next' : unlocked ? 'open' : 'locked'
                    return (
                      <button key={u.id} className={`wo wo-${st}`} disabled={!unlocked} onClick={() => onStart(u.id)} style={{ '--d': `${i * 60}ms` }}>
                        <span className="wo-top">
                          <span className="mono wo-code">
                            WO-SKY{idx + 1}0{i + 1} · {destinationFor(u.id)}
                          </span>
                          <span className="wo-stamp">{STAMP[st]}</span>
                        </span>
                        <span className="wo-title">
                          <Pictogram name={u.icon} />
                          <b>{u.title}</b>
                        </span>
                        <small className="wo-desc">{u.desc}</small>
                        <span className="wo-foot">
                          {rec ? (
                            <span className="dep-stars">
                              {[1, 2, 3].map((n) => (
                                <span key={n} className={n <= rec.stars ? 'on' : ''} />
                              ))}
                            </span>
                          ) : (
                            <span />
                          )}
                          <span className="wo-go">
                            {!unlocked ? (
                              <>
                                <Pictogram name="lock" /> Verrouillée
                              </>
                            ) : (
                              <>
                                {rec ? 'Rejouer' : 'Commencer'} <Pictogram name="arrow_forward" />
                              </>
                            )}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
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
