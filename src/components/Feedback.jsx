import { useEffect, useRef, useState } from 'react'
import { Pictogram } from './ui.jsx'

// Outil de retour : bouton « Retour » en haut à droite.
// 1. on clique sur le bouton → mode sélection (l'élément survolé est encadré, Échap annule)
// 2. on clique sur un élément → panneau pour écrire le retour
// 3. « Copier » → un texte prêt à coller (page, élément, retour) part dans le presse-papier

const UI_ATTR = 'data-feedback-ui'

function describe(el) {
  const parts = []
  let n = el
  while (n && n.nodeType === 1 && n !== document.body && parts.length < 5) {
    let s = n.tagName.toLowerCase()
    if (n.id) s += `#${n.id}`
    const cls = [...n.classList].filter((c) => !c.startsWith('tone-')).slice(0, 2)
    if (cls.length) s += `.${cls.join('.')}`
    parts.unshift(s)
    n = n.parentElement
  }
  return parts.join(' > ')
}

function label(el) {
  const t = (el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('alt') || el.innerText || '')
    .replace(/\s+/g, ' ')
    .trim()
  if (t) return t.length > 140 ? `${t.slice(0, 140)}…` : t
  return el.tagName === 'CANVAS' ? '(scène 3D)' : '(sans texte)'
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

export default function Feedback({ view }) {
  const [mode, setMode] = useState('off') // off | pick | write
  const [box, setBox] = useState(null)
  const [target, setTarget] = useState(null)
  const [note, setNote] = useState('')
  const [status, setStatus] = useState('')
  const area = useRef()

  // Sélection : survol encadré, clic intercepté avant l'application.
  useEffect(() => {
    if (mode !== 'pick') return
    const isUi = (el) => el.closest?.(`[${UI_ATTR}]`)
    const move = (e) => {
      if (isUi(e.target)) return setBox(null)
      const r = e.target.getBoundingClientRect()
      setBox({ x: r.left, y: r.top, w: r.width, h: r.height })
    }
    const click = (e) => {
      if (isUi(e.target)) return
      e.preventDefault()
      e.stopPropagation()
      const el = e.target
      const r = el.getBoundingClientRect()
      setTarget({
        path: describe(el),
        text: label(el),
        point: `${Math.round(e.clientX)},${Math.round(e.clientY)}`,
      })
      setBox({ x: r.left, y: r.top, w: r.width, h: r.height })
      setMode('write')
    }
    const block = (e) => !isUi(e.target) && (e.preventDefault(), e.stopPropagation())
    const key = (e) => e.key === 'Escape' && (setMode('off'), setBox(null))
    window.addEventListener('mousemove', move, true)
    window.addEventListener('click', click, true)
    window.addEventListener('mousedown', block, true)
    window.addEventListener('pointerdown', block, true)
    window.addEventListener('keydown', key, true)
    document.body.classList.add('fb-picking')
    return () => {
      window.removeEventListener('mousemove', move, true)
      window.removeEventListener('click', click, true)
      window.removeEventListener('mousedown', block, true)
      window.removeEventListener('pointerdown', block, true)
      window.removeEventListener('keydown', key, true)
      document.body.classList.remove('fb-picking')
    }
  }, [mode])

  useEffect(() => {
    if (mode === 'write') area.current?.focus()
  }, [mode])

  const close = () => {
    setMode('off')
    setBox(null)
    setTarget(null)
    setNote('')
  }

  const send = async () => {
    const text = [
      '[Retour SkyLab English]',
      `Page : ${view} — ${location.href}`,
      `Écran : ${innerWidth}×${innerHeight}`,
      `Élément : ${target.path}`,
      `Contenu : « ${target.text} »`,
      `Point cliqué : ${target.point}`,
      `Retour : ${note.trim()}`,
    ].join('\n')
    const ok = await copy(text)
    setStatus(ok ? 'Retour copié dans le presse-papier.' : 'Copie impossible : sélectionne le texte à la main.')
    if (ok) close()
    setTimeout(() => setStatus(''), 2600)
  }

  return (
    <div {...{ [UI_ATTR]: '' }}>
      {mode === 'off' && (
        <button className="fb-tab" onClick={() => setMode('pick')} title="Sélectionner un élément et laisser un retour">
          <Pictogram name="rate_review" />
          Retour
        </button>
      )}
      {mode === 'pick' && (
        <div className="fb-hint">
          <Pictogram name="ads_click" /> Clique sur l'élément à commenter
          <button className="btn btn-outline sm" onClick={close}>
            Annuler · Échap
          </button>
        </div>
      )}
      {box && mode !== 'off' && (
        <div className="fb-box" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />
      )}
      {mode === 'write' && target && (
        <div className="fb-panel card">
          <span className="caps-label">Retour sur</span>
          <code className="fb-path">{target.path}</code>
          <p className="fb-text">« {target.text} »</p>
          <textarea
            ref={area}
            rows={4}
            value={note}
            placeholder="Ce qui ne va pas, ce que tu voudrais à la place…"
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && note.trim()) send()
              if (e.key === 'Escape') close()
            }}
          />
          <div className="row end">
            <button className="btn btn-outline sm" onClick={close}>
              Annuler
            </button>
            <button className="btn btn-primary sm" disabled={!note.trim()} onClick={send}>
              <Pictogram name="content_copy" /> Copier
            </button>
          </div>
        </div>
      )}
      {status && <div className="toast">{status}</div>}
    </div>
  )
}
