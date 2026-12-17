import { useEffect, useMemo, useState } from 'react'
import { speak, sfx } from '../lib/audio.js'
import { Pictogram } from './ui.jsx'

// Affiche une question et remonte la réponse choisie via onChange(value | null).
// value : index (mcq/listen) ou tableau de mots (order).
export default function Question({ q, locked, onChange }) {
  const [sel, setSel] = useState(null)
  const [built, setBuilt] = useState([]) // indices des tuiles posées (order)

  useEffect(() => {
    setSel(null)
    setBuilt([])
    if (q.type === 'listen') setTimeout(() => speak(q.say), 350)
  }, [q])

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

  return (
    <div className="question">
      <div className="q-kind">
        <Pictogram name={q.type === 'listen' ? 'headphones' : q.type === 'order' ? 'reorder' : 'checklist'} />
        {q.type === 'listen' ? 'Listening · Écoute' : q.type === 'order' ? 'Word order · Construis la phrase' : 'Choose · Choisis la bonne réponse'}
      </div>
      <h2 className="q-prompt">{q.prompt}</h2>

      {q.type === 'listen' && (
        <div className="listen-row">
          <button className="speaker" onClick={() => speak(q.say)} title="Réécouter">
            <Pictogram name="volume_up" size={30} />
          </button>
          <button className="speaker slow" onClick={() => speak(q.say, 0.6)} title="Ralenti">
            <Pictogram name="slow_motion_video" size={22} />
          </button>
          <span className="hint">Écoutez le message radio / l'annonce</span>
        </div>
      )}

      {(q.type === 'mcq' || q.type === 'listen') && (
        <div className="choices">
          {q.choices.map((c, i) => (
            <button
              key={i}
              className={`choice ${sel === i ? 'selected' : ''} ${locked && i === q.answer ? 'right' : ''} ${
                locked && sel === i && i !== q.answer ? 'wrong' : ''
              }`}
              onClick={() => pick(i)}
            >
              <span className="key">{String.fromCharCode(65 + i)}</span>
              {c}
            </button>
          ))}
        </div>
      )}

      {q.type === 'order' && (
        <div className="order">
          <div className="answer-line">
            {built.length === 0 && <span className="placeholder">Touchez les mots dans l'ordre…</span>}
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
