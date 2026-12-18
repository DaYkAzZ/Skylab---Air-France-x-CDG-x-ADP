import { useEffect, useMemo, useState } from 'react'
import { ACCENTS, speak, sfx } from '../lib/audio.js'
import { Pictogram } from './ui.jsx'

// Une question, entièrement en anglais (immersion). Le français n'apparaît que sur demande (« Aide FR »).
// onChange(value | null) : index de la réponse d'origine (choix) ou tableau de mots (order).
const KIND = {
  mcq: ['checklist', 'Choose the best answer'],
  fill: ['edit_note', 'Fill the gap'],
  listen: ['headphones', 'Listening'],
  dialogue: ['forum', 'Dialogue · Reply'],
  order: ['reorder', 'Build the sentence'],
}

export default function Question({ q, locked, onChange }) {
  const [sel, setSel] = useState(null)
  const [built, setBuilt] = useState([]) // indices des tuiles posées (order)
  const [hint, setHint] = useState(false)
  const audio = q.type === 'listen' || q.type === 'dialogue'

  useEffect(() => {
    setSel(null)
    setBuilt([])
    setHint(false)
    if (audio) {
      const t = setTimeout(() => speak(q.say, 0.92, q.accent), 450)
      return () => clearTimeout(t)
    }
  }, [q])

  // Les réponses sont mélangées à l'affichage (dans les données, la bonne réponse peut être toujours la même).
  const order = useMemo(() => (q.choices ? shuffle(q.choices.map((_, i) => i)) : []), [q])
  const tiles = useMemo(() => (q.type === 'order' ? shuffle(q.words.map((w, i) => ({ w, i }))) : []), [q])

  const pick = (i) => {
    if (locked) return
    sfx.click()
    setSel(i)
    onChange(i)
  }

  const toggleTile = (i) => {
    if (locked) return
    sfx.click()
    const next = built.includes(i) ? built.filter((x) => x !== i) : [...built, i]
    setBuilt(next)
    onChange(next.length ? next.map((k) => q.words[k]) : null)
  }

  const [icon, label] = KIND[q.type] || KIND.mcq
  const gapText = q.type === 'fill' ? q.text.split('___') : null

  return (
    <div className="question">
      <div className="q-kind">
        <Pictogram name={icon} />
        {label}
        {audio && q.accent && <span className="q-accent">{ACCENTS[q.accent]?.label} accent</span>}
      </div>

      {audio && (
        <div className={`listen-row ${q.type === 'dialogue' ? 'is-dialogue' : ''}`}>
          <button className="speaker" onClick={() => speak(q.say, 0.92, q.accent)} title="Play again">
            <Pictogram name="volume_up" size={30} />
          </button>
          <button className="speaker slow" onClick={() => speak(q.say, 0.6, q.accent)} title="Slower">
            <Pictogram name="slow_motion_video" size={22} />
          </button>
          {q.type === 'dialogue' ? (
            <div className="bubble">
              <span className="caps-label">{q.who}</span>
              {locked || hint ? <p>“{q.say}”</p> : <p className="muted">Listen first… the text appears after your answer.</p>}
            </div>
          ) : (
            <span className="hint">Listen to the announcement or radio message</span>
          )}
        </div>
      )}

      <h2 className="q-prompt">{q.prompt}</h2>

      {gapText && (
        <p className="gap-text">
          {gapText[0]}
          <span className={`gap ${sel != null ? 'filled' : ''}`}>{sel != null ? q.choices[sel] : '_____'}</span>
          {gapText[1]}
        </p>
      )}

      {q.type !== 'order' && (
        <div className="choices">
          {order.map((i, k) => (
            <button
              key={i}
              className={`choice ${sel === i ? 'selected' : ''} ${locked && i === q.answer ? 'right' : ''} ${
                locked && sel === i && i !== q.answer ? 'wrong' : ''
              }`}
              onClick={() => pick(i)}
            >
              <span className="key">{String.fromCharCode(65 + k)}</span>
              {q.choices[i]}
            </button>
          ))}
        </div>
      )}

      {q.type === 'order' && (
        <div className="order">
          <div className="answer-line">
            {built.length === 0 && <span className="placeholder">Tap the words in the right order…</span>}
            {built.map((i) => (
              <button key={i} className="tile placed" onClick={() => toggleTile(i)}>
                {q.words[i]}
              </button>
            ))}
          </div>
          <div className="tiles">
            {tiles.map(({ w, i }) => (
              <button key={i} className={`tile ${built.includes(i) ? 'used' : ''}`} onClick={() => toggleTile(i)}>
                {w}
              </button>
            ))}
          </div>
          {q.words.length > q.answer.length && <small className="muted">One word is not needed.</small>}
        </div>
      )}

      {q.fr && (
        <div className="fr-help">
          {hint ? (
            <p>
              <b>FR</b> {q.fr}
            </p>
          ) : (
            <button className="link-btn" onClick={() => setHint(true)}>
              <Pictogram name="translate" /> Aide FR
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export function isCorrect(q, value) {
  if (value == null) return false
  if (q.type === 'order') return value.join(' ') === q.answer.join(' ')
  return value === q.answer
}

export function correctText(q) {
  if (q.type === 'order') return q.answer.join(' ')
  return q.choices[q.answer]
}

function shuffle(a) {
  a = [...a]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
