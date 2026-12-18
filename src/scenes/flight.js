import { burst, puff, rand, seeded, sparkles, toLayer, wait } from './fx.js'

// ---------- Avion vu de profil (nez à droite), centré sur (0, 0) ----------
// Livrée neutre SkyLab (DA §8 : l'avion qui peut s'écraser ne porte pas le logo partenaire).
const FIN = 'M-92,-22 L-160,-112 L-192,-112 L-152,-22 Z'
const windows = Array.from({ length: 17 }, (_, i) => `<rect x="${-112 + i * 14}" y="-13" width="7" height="9" rx="2.5"/>`).join('')

// livery 'skylab' : neutre (avion du quiz qui peut s'écraser) · 'partner' : bandes Air France + logo officiel
export function planeSvg(id = 'p', livery = 'skylab') {
  const partner = livery === 'partner'
  const stripes = partner
    ? [-128, -119, -110].map((x) => `<path d="M${x},-22 L${x + 7},-22 L${x - 61},-112 L${x - 68},-112 Z" fill="#051039"/>`).join('') +
      `<path d="M-101,-22 L-94,-22 L-162,-112 L-169,-112 Z" fill="#E1141C"/>`
    : `<path d="M-122,-22 L-112,-22 L-180,-112 L-190,-112 Z" fill="#051039"/><path d="M-108,-22 L-100,-22 L-168,-112 L-176,-112 Z" fill="#D7141F"/>`
  const title = partner
    ? `<image href="/brand/air-france.png" x="30" y="-23" width="92" height="8" preserveAspectRatio="xMinYMid meet"/>`
    : `<text x="-60" y="-16.5" font-family="Archivo, Arial, sans-serif" font-weight="900" font-size="9.5" letter-spacing="1.5" fill="#051039">SKYLAB</text>`
  return `
  <g class="plane">
    <g class="gear" opacity="0">
      <rect x="-24" y="20" width="5" height="30" fill="#8A909B"/><circle cx="-21.5" cy="54" r="8" fill="#16181E"/>
      <rect x="128" y="18" width="4" height="26" fill="#8A909B"/><circle cx="130" cy="48" r="6.5" fill="#16181E"/>
    </g>
    <path d="M-150,-3 L-210,-16 L-203,-3 L-152,8 Z" fill="#E6E7EA"/>
    <path d="${FIN}" fill="#F4F4F1"/>
    <g clip-path="url(#${id}-fin)">${stripes}</g>
    <path d="M-150,-24 L130,-24 C165,-24 186,-12 193,2 C186,14 165,24 130,24 L-120,24 C-150,24 -176,8 -197,-14 L-198,-20 C-186,-24 -170,-24 -150,-24 Z" fill="#F4F4F1"/>
    <path d="M-150,8 L189,8 C181,16 162,24 130,24 L-120,24 C-132,24 -142,18 -150,8 Z" fill="#E6E7EA"/>
    ${partner ? '' : '<rect x="-140" y="4.5" width="322" height="2.5" fill="#D7141F"/>'}
    <g fill="#16181E">${windows}</g>
    ${partner
      ? '<path d="M150,-16 C164,-18 177,-13 187,-4 L184,0 C173,-6 161,-7 148,-6 Z" fill="#16181E"/>'
      : '<path d="M160,-15 L177,-11 L182,-4 L162,-5 Z" fill="#16181E"/>'}
    <rect x="135" y="-16" width="10" height="20" rx="2" fill="none" stroke="#C9CCD3" stroke-width="1.5"/>
    ${title}
    <text x="-178" y="-1" font-family="'B612 Mono', monospace" font-weight="700" font-size="7" fill="#051039">F-SKYL</text>
    <path d="M-15,10 L-100,36 L-84,39 L32,14 Z" fill="#C9CCD3"/>
    ${partner ? '<path d="M-100,36 C-110,30 -114,20 -112,10 L-106,11 C-106,21 -100,30 -90,37 Z" fill="#B8BEC8"/>' : ''}
    <rect x="12" y="15" width="10" height="10" fill="#C9CCD3"/>
    <rect x="-30" y="20" width="72" height="23" rx="11.5" fill="#F4F4F1" stroke="#C9CCD3" stroke-width="1.5"/>
    <ellipse cx="41" cy="31.5" rx="5" ry="10" fill="#6E7480"/>
    <circle class="engine-anchor" cx="-30" cy="31.5" r="0.1" fill="none"/>
    <circle class="blink" cx="-188" cy="-110" r="3.5" fill="#FF2A2A"/>
  </g>`
}

export function planeDefs(id = 'p') {
  return `<clipPath id="${id}-fin"><path d="${FIN}"/></clipPath>`
}

// ---------- Décor ----------
function cloud(x, y, s, fill) {
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})" fill="${fill}"><circle cx="-35" cy="-5" r="28"/><circle cx="5" cy="-20" r="38"/><circle cx="45" cy="-2" r="26"/><rect x="-66" y="-8" width="137" height="28" rx="14"/></g>`
}
function cloudLayer(cls, n, [y0, y1], [s0, s1], fill, seed) {
  const r = seeded(seed)
  let out = ''
  for (let i = 0; i < n; i++) {
    const x = ((i + r()) * 1600) / n
    const y = y0 + r() * (y1 - y0)
    const s = s0 + r() * (s1 - s0)
    out += cloud(x, y, s, fill) + cloud(x + 1600, y, s, fill)
  }
  return `<g class="drift ${cls}">${out}</g>`
}

export function buildFlight(svg, ui, opts = {}) {
  const dashes = Array.from({ length: 28 }, (_, i) => `<rect x="${i * 120}" y="733" width="60" height="5" fill="#F4F4F1"/>`).join('')
  svg.innerHTML = `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4F6F9C"/><stop offset=".62" stop-color="#9FB4CF"/><stop offset="1" stop-color="#D9E1E8"/>
    </linearGradient>
    ${planeDefs('p')}
  </defs>
  <rect width="1600" height="900" fill="url(#sky)"/>
  <circle cx="1240" cy="210" r="160" fill="#FFF4E5" opacity=".14"/>
  <circle cx="1240" cy="210" r="62" fill="#FFF4E5" opacity=".6"/>
  ${cloudLayer('far', 9, [470, 600], [1.0, 1.5], '#C3D0E0', 1)}
  ${cloudLayer('mid', 7, [580, 740], [1.4, 2.0], '#DFE6EE', 2)}
  <g class="ground" style="transform: translateY(520px)">
    <rect y="640" width="1600" height="260" fill="#9AA58E"/>
    <rect y="640" width="1600" height="14" fill="#7F8B76"/>
    <rect x="0" y="700" width="1600" height="72" fill="#8E949D"/>
    <rect x="0" y="702" width="1600" height="3" fill="#F4F4F1"/><rect x="0" y="767" width="1600" height="3" fill="#F4F4F1"/>
    <g class="drift dashes">${dashes}</g>
  </g>
  <g class="fx-back"></g>
  <g transform="translate(1010 430) scale(1.25)"><g class="act"><g class="bob">${planeSvg('p', opts.livery)}</g></g></g>
  <g class="fx-front"></g>
  ${cloudLayer('near', 5, [810, 900], [2.0, 2.8], '#F2F5F8', 3)}`

  const q = (s) => svg.querySelector(s)
  const act = q('.act')
  const back = q('.fx-back')
  const front = q('.fx-front')
  const plane = q('.plane')

  return {
    async correct() {
      // Looping complet : position sur un cercle, avion tangent à la trajectoire.
      const R = 120
      const frames = Array.from({ length: 25 }, (_, i) => {
        const th = (i / 24) * Math.PI * 2
        return { transform: `translate(${R * Math.sin(th)}px, ${R * Math.cos(th) - R}px) rotate(${(-th * 180) / Math.PI}deg)` }
      })
      ui.toast('+10 XP')
      await act.animate(frames, { duration: 1600, easing: 'cubic-bezier(.45,.05,.55,.95)' }).finished
      const p = toLayer(plane, front)
      sparkles(front, p.x, p.y - 20, 22)
      await wait(500)
    },

    async wrong() {
      ui.vignette()
      const eng = q('.engine-anchor')
      const smoke = setInterval(() => {
        const p = toLayer(eng, back)
        const fire = Math.random() < 0.35
        puff(back, p.x, p.y, { r: rand(7, 12), color: fire ? '#E74011' : '#4A4F5A', dx: rand(-380, -260), dy: rand(-90, -20), scale: fire ? 2 : 4, dur: fire ? 600 : 1600 })
      }, 55)
      await act.animate(
        [0, -4, 4, -3, 3, 0].map((d, i) => ({ transform: `translate(${d * 1.5}px, ${i % 2 ? 2 : -2}px) rotate(${d * 0.7}deg)` })),
        { duration: 600 },
      ).finished
      await act.animate(
        [
          { transform: 'translate(0px,0px) rotate(0deg)' },
          { transform: 'translate(-60px,110px) rotate(20deg)', offset: 0.45 },
          { transform: 'translate(-220px,560px) rotate(58deg)' },
        ],
        { duration: 1600, easing: 'cubic-bezier(.5,0,.85,.55)', fill: 'forwards' },
      ).finished
      clearInterval(smoke)
      const p = toLayer(plane, front)
      const x = p.x
      const y = Math.min(p.y, 880)
      ui.shake()
      burst(front, x, y, { n: 34, colors: ['#FFC72C', '#E74011', '#D7141F', '#FFF4E5'], speed: [260, 620], angle: [-165, -15], gravity: 700, dur: 1200, size: [10, 26] })
      burst(front, x, y, { n: 14, colors: ['#2A2E36', '#4A4F5A', '#F4F4F1'], speed: [300, 700], angle: [-150, -30], gravity: 1200, dur: 1300, size: [8, 18], shape: 'rect' })
      for (let i = 0; i < 8; i++) puff(front, x + rand(-60, 60), y - rand(0, 40), { r: rand(18, 30), color: '#3A3F4A', dy: -rand(120, 220), dx: -rand(40, 140), scale: 3, dur: 2200, delay: 150 + i * 60 })
      await wait(1300)
      act.getAnimations().forEach((a) => a.cancel())
      ui.toast('Avion de remplacement')
      await act.animate([{ transform: 'translate(-1150px,0px)' }, { transform: 'translate(0px,0px)' }], { duration: 1400, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished
    },

    async finish() {
      const drifts = [...svg.querySelectorAll('.drift')]
      for (const sel of ['.near', '.mid']) q(sel).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1400, fill: 'forwards' })
      q('.ground').animate([{ transform: 'translateY(520px)' }, { transform: 'translateY(0px)' }], { duration: 2300, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' })
      q('.gear').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: 700, fill: 'forwards' })
      ui.banner('Approche finale sur JFK')
      await act.animate(
        [
          { transform: 'translate(0px,0px) rotate(0deg)' },
          { transform: 'translate(0px,150px) rotate(-2deg)', offset: 0.7 },
          { transform: 'translate(0px,229px) rotate(-6deg)' },
        ],
        { duration: 2700, easing: 'ease-in-out', fill: 'forwards' },
      ).finished
      // Toucher : fumée des pneus, l'avion repose son nez, le décor ralentit.
      const wheel = q('.gear circle')
      for (let i = 0; i < 9; i++) {
        const p = toLayer(wheel, back)
        puff(back, p.x + rand(-6, 6), p.y + 4, { r: rand(6, 10), color: '#E9ECEF', dx: -rand(120, 260), dy: -rand(10, 40), scale: 3, dur: 1100, delay: i * 40 })
      }
      act.animate([{ transform: 'translate(0px,229px) rotate(-6deg)' }, { transform: 'translate(0px,233px) rotate(0deg)' }], { duration: 600, easing: 'ease-in', fill: 'forwards' })
      const t0 = performance.now()
      await new Promise((done) => {
        const step = (t) => {
          const k = Math.min(1, (t - t0) / 2600)
          drifts.forEach((d) => d.getAnimations().forEach((a) => (a.playbackRate = Math.max(0.02, 1 - k))))
          if (k < 1) requestAnimationFrame(step)
          else done()
        }
        requestAnimationFrame(step)
      })
      ui.banner('Bienvenue à New York · JFK')
    },
  }
}
