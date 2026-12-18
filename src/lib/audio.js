// Effets sonores synthétisés (Web Audio) — aucun fichier audio requis.
let ctx
const ac = () => (ctx ||= new (window.AudioContext || window.webkitAudioContext)())

function tone({ freq = 440, to, type = 'sine', dur = 0.2, vol = 0.2, delay = 0 }) {
  const a = ac()
  const t = a.currentTime + delay
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(a.destination)
  o.start(t)
  o.stop(t + dur + 0.05)
}

function noise({ dur = 1, vol = 0.4, delay = 0, lp = 800 }) {
  const a = ac()
  const t = a.currentTime + delay
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2)
  const src = a.createBufferSource()
  src.buffer = buf
  const f = a.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.setValueAtTime(lp, t)
  f.frequency.exponentialRampToValueAtTime(60, t + dur)
  const g = a.createGain()
  g.gain.value = vol
  src.connect(f).connect(g).connect(a.destination)
  src.start(t)
}

export const sfx = {
  enabled: true,
  correct() {
    if (!this.enabled) return
    tone({ freq: 660, dur: 0.12, vol: 0.15, type: 'triangle' })
    tone({ freq: 990, dur: 0.25, vol: 0.15, type: 'triangle', delay: 0.1 })
    tone({ freq: 300, to: 1200, dur: 0.9, vol: 0.05, type: 'sawtooth', delay: 0.15 }) // « whoosh » moteur
  },
  wrong() {
    if (!this.enabled) return
    tone({ freq: 220, to: 110, dur: 0.35, vol: 0.18, type: 'square' })
    tone({ freq: 900, to: 120, dur: 1.4, vol: 0.06, type: 'sawtooth', delay: 0.25 }) // piqué
    noise({ dur: 1.6, vol: 0.6, delay: 1.5, lp: 1200 }) // explosion
  },
  click() {
    if (!this.enabled) return
    tone({ freq: 520, dur: 0.05, vol: 0.06, type: 'triangle' })
  },
  win() {
    if (!this.enabled) return
    ;[523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, dur: 0.3, vol: 0.13, type: 'triangle', delay: i * 0.12 }))
  },
  ding() {
    if (!this.enabled) return
    tone({ freq: 880, dur: 0.6, vol: 0.12 })
    tone({ freq: 1318, dur: 0.8, vol: 0.08, delay: 0.18 })
  },
}

// Synthèse vocale anglaise avec accent : à CDG on entend des Américains, des Britanniques,
// des Indiens, des Australiens… L'accent demandé est utilisé si le navigateur a la voix, sinon une autre voix anglaise.
export const ACCENTS = {
  gb: { lang: 'en-GB', label: 'British' },
  us: { lang: 'en-US', label: 'American' },
  in: { lang: 'en-IN', label: 'Indian' },
  au: { lang: 'en-AU', label: 'Australian' },
}

export function speak(text, rate = 0.92, accent = 'gb') {
  if (!('speechSynthesis' in window)) return false
  const u = new SpeechSynthesisUtterance(text)
  const voices = speechSynthesis.getVoices()
  const lang = ACCENTS[accent]?.lang || 'en-GB'
  u.voice =
    voices.find((v) => v.lang === lang && /natural|online|google/i.test(v.name)) ||
    voices.find((v) => v.lang === lang) ||
    voices.find((v) => v.lang.replace('_', '-') === lang) ||
    voices.find((v) => v.lang === 'en-GB') ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  u.lang = u.voice?.lang || lang
  u.rate = rate
  speechSynthesis.cancel()
  speechSynthesis.speak(u)
  return true
}
