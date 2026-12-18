import { h, rand, sparkles, toLayer, wait } from './fx.js'
import { place, SKIN } from './people.js'

// Cabine (scène « cabin ») : vue depuis l'avant, dans l'axe de l'allée, en perspective.
// Rangées du fond vers l'avant, passagers face à la caméra, PNC et chariot dans l'allée.

const VP = { x: 800 }
const depthT = (d) => 1 - 1 / (1 + 0.45 * d) // 0 = au premier plan, → 1 au fond
const floorY = (t) => 900 - 380 * t
const aisleHalf = (t) => 250 - 190 * t
const wallX = (t) => 640 * t

const SHIRTS = ['#1F8A84', '#B07B4E', '#5D6B85', '#D7141F', '#7E8C9E', '#6E5BA8', '#E6E7EA', '#28297D']
const SKINS = Object.values(SKIN)
const HAIRS = ['#1D1A19', '#4A2F21', '#C9A15B', '#9A9A9A', '#8E3B1E']

function seated(x, y, sc, i) {
  const shirt = SHIRTS[i % SHIRTS.length]
  const skin = SKINS[(i * 3) % SKINS.length]
  const hair = HAIRS[(i * 7) % HAIRS.length]
  const look = ((i * 5) % 3) - 1 // regard gauche / face / droite
  const long = i % 3 === 0
  return `
  <g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})"><g class="rig sp" data-mood="neutral">
    <rect x="-44" y="-214" width="88" height="176" rx="14" fill="#1C2A6B"/>
    <rect x="-36" y="-210" width="72" height="34" rx="6" fill="#F4F4F1"/>
    ${long ? `<path d="M-26,-160 C-30,-120 -24,-104 -14,-100 L14,-100 C24,-104 30,-120 26,-160 Z" fill="${hair}"/>` : ''}
    <rect x="-30" y="-120" width="60" height="84" rx="18" fill="${shirt}"/>
    <rect x="-7" y="-132" width="14" height="16" fill="${skin}"/>
    <g class="sp-head" style="transform-origin:0px -128px">
      <circle cx="0" cy="-152" r="24" fill="${skin}"/>
      <path d="M-24,-156 C-24,-184 24,-184 24,-156 C14,-170 -14,-170 -24,-156 Z" fill="${hair}"/>
      <g class="j-eyes" style="transform-origin:0px -152px"><circle cx="${-8 + look * 3}" cy="-152" r="2.6" fill="#16181E"/><circle cx="${8 + look * 3}" cy="-152" r="2.6" fill="#16181E"/></g>
      <g class="j-mouth" transform="translate(${look * 2} 0)">
        <path class="m-neutral" d="M-5,-139 L5,-139" stroke="#5A2A22" stroke-width="2.4" stroke-linecap="round"/>
        <path class="m-happy" d="M-7,-141 C-5,-133 5,-133 7,-141 Z" fill="#7A2E26"/>
        <ellipse class="m-oh" cx="0" cy="-138" rx="4" ry="5" fill="#5A2A22"/>
        <path class="m-sad" d="M-6,-136 C-4,-142 4,-142 6,-136" fill="none" stroke="#5A2A22" stroke-width="2.4"/>
      </g>
    </g>
    <g class="sp-hands" opacity="0"><circle class="hl" cx="-12" cy="-80" r="8" fill="${skin}"/><circle class="hr" cx="12" cy="-80" r="8" fill="${skin}"/></g>
    <rect x="-48" y="-50" width="96" height="40" rx="10" fill="#16267A"/>
  </g></g>`
}

function mask(x, y, sc) {
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(3)})"><g class="mask" opacity="0">
    <line x1="0" y1="0" x2="0" y2="70" stroke="#E6E7EA" stroke-width="3"/>
    <path d="M-14,70 L14,70 L10,92 L-10,92 Z" fill="#FFC72C"/></g></g>`
}

export function buildCabin(svg, ui) {
  const rows = [7, 5.4, 4.2, 3.2, 2.3, 1.5]
  let i = 0
  let rowsFar = ''
  let rowsNear = ''
  let masks = ''
  let windows = ''
  const seats = []
  for (const d of rows) {
    const t = depthT(d)
    const s = 1 - t
    const hw = aisleHalf(t)
    const yf = floorY(t) - 8 * s
    let row = ''
    for (const side of [-1, 1]) {
      const inner = VP.x + side * (hw + 8 * s)
      const outer = side < 0 ? wallX(t) + 40 * s : 1600 - wallX(t) - 40 * s
      const w = Math.abs(inner - outer)
      const sc = w / 2 / 100
      for (const k of [0.25, 0.75]) {
        const x = Math.min(inner, outer) + w * k
        row += seated(x, yf, sc, i++)
        masks += mask(x, 250 * t + 150 * s + 40 * s, sc)
        seats.push({ d, side, aisle: (side < 0 && k === 0.75) || (side > 0 && k === 0.25) })
      }
      const wx = side < 0 ? wallX(t) + 10 * s : 1600 - wallX(t) - 10 * s
      const wy = 250 * t + 330 * s
      windows += `<rect class="win" x="${(wx - 9 * s).toFixed(1)}" y="${wy.toFixed(1)}" width="${(18 * s).toFixed(1)}" height="${(64 * s).toFixed(1)}" rx="${(8 * s).toFixed(1)}" fill="#BFD3EA"/>`
    }
    if (d > 2.8) rowsFar += row
    else rowsNear += row
  }

  svg.innerHTML = `
  <g class="cabin">
    <rect width="1600" height="900" fill="#E9ECEF"/>
    <polygon points="0,0 1600,0 960,250 640,250" fill="#F4F5F7"/>
    <polygon points="0,0 640,250 640,520 0,900" fill="#DDE1E6"/>
    <polygon points="1600,0 960,250 960,520 1600,900" fill="#DDE1E6"/>
    <polygon points="0,900 1600,900 960,520 640,520" fill="#8A909B"/>
    <polygon points="${VP.x - 250},900 ${VP.x + 250},900 ${VP.x + 60},520 ${VP.x - 60},520" fill="#28297D"/>
    <rect x="640" y="250" width="320" height="270" fill="#E3E7EC"/>
    <rect x="700" y="300" width="200" height="220" fill="#051039"/>
    <rect x="770" y="266" width="60" height="22" rx="2" fill="#138A4B"/><text x="800" y="282" text-anchor="middle" font-family="Hind, Arial" font-weight="700" font-size="14" fill="#FFF">EXIT</text>
    ${windows}
    <polygon class="bins" points="0,20 640,255 640,300 0,200" fill="#F7F8FA"/>
    <polygon points="1600,20 960,255 960,300 1600,200" fill="#F7F8FA"/>
    <polygon points="0,200 640,300 640,306 0,214" fill="#FFF4E5"/>
    <polygon points="1600,200 960,300 960,306 1600,214" fill="#FFF4E5"/>
    <g class="bin-door"><polygon points="0,30 230,114 230,236 0,200" fill="#EEF0F3" stroke="#C9CED6" stroke-width="2"/></g>
    ${rowsFar}
    <g class="L-crew"></g>
    ${rowsNear}
    ${masks}
    <g class="fx"></g>
  </g>
  <rect class="tint" width="1600" height="900" fill="#FF1A1A" opacity="0" style="mix-blend-mode:multiply"/>`

  const q = (s) => svg.querySelector(s)
  const fx = q('.fx')
  const cabin = q('.cabin')
  const pax = [...svg.querySelectorAll('.sp')]
  pax.forEach((p) => {
    const eyes = p.querySelector('.j-eyes')
    eyes.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1)', offset: 0.95 }, { transform: 'scaleY(.1)', offset: 0.975 }, { transform: 'scaleY(1)' }], {
      duration: 3000 + rand(0, 3000),
      iterations: Infinity,
      delay: -rand(0, 3000),
    })
  })
  const mood = (m) => pax.forEach((p) => (p.dataset.mood = m))

  // PNC et chariot dans l'allée (profondeur ~2,7).
  const tC = depthT(2.7)
  const sC = 1 - tC
  const crewLayer = q('.L-crew')
  const trolley = h('g', { transform: `translate(${VP.x + 40 * sC} ${floorY(tC) + 30 * sC}) scale(${(sC * 2).toFixed(3)})` }, crewLayer)
  const trolleyAct = h('g', {}, trolley)
  trolleyAct.innerHTML = `<rect x="-40" y="-150" width="80" height="140" rx="6" fill="#C9CED6"/><rect x="-36" y="-140" width="72" height="12" fill="#051039"/>
    <rect x="-34" y="-120" width="68" height="30" rx="3" fill="#E3E7EC"/><rect x="-34" y="-84" width="68" height="30" rx="3" fill="#E3E7EC"/>
    <rect x="-30" y="-166" width="14" height="18" rx="3" fill="#D7141F"/><rect x="-10" y="-170" width="10" height="22" rx="3" fill="#3BA0E3"/><circle cx="-26" cy="-6" r="6" fill="#16181E"/><circle cx="26" cy="-6" r="6" fill="#16181E"/>`
  const crew = place(crewLayer, VP.x - 70 * sC, floorY(tC), sC * 2.1, { role: 'crew', skirt: true, skin: SKIN.light, hair: 'brown', hairStyle: 'bun', mood: 'happy', itemF: '<g class="cup" opacity="0"><path d="M-7,-8 L7,-8 L5,8 L-5,8 Z" fill="#FFFFFF" stroke="#C9CCD3"/></g>' })
  const target = pax.find((p, k) => seats[k].d === 2.3 && seats[k].side > 0 && seats[k].aisle)

  return {
    async correct() {
      const cup = crew.el.querySelector('.cup')
      cup.setAttribute('opacity', 1)
      await crew.pose({ armF: [-80, -20], head: 6 }, 450)
      target.dataset.mood = 'happy'
      target.querySelector('.sp-head').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 500 })
      const p = toLayer(cup, fx)
      sparkles(fx, p.x, p.y - 20, 12)
      ui.toast('Service parfait · +10 XP')
      await wait(700)
      cup.setAttribute('opacity', 0)
      await crew.rest()
      pax.forEach((sp, k) => k % 4 === 0 && (sp.dataset.mood = 'happy'))
      await trolleyAct.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(6px)' }, { transform: 'translateY(0)' }], { duration: 400 }).finished
      await wait(600)
      mood('neutral')
    },

    async wrong() {
      ui.vignette()
      q('.tint').animate([0, 0.35, 0.1, 0.35, 0.1, 0.3, 0].map((o) => ({ opacity: o })), { duration: 2400 })
      // Turbulences : secousses de toute la cabine.
      cabin.animate(
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => ({ transform: k === 10 ? 'translate(0,0) rotate(0)' : `translate(${rand(-14, 14)}px, ${rand(-22, 22)}px) rotate(${rand(-1.2, 1.2)}deg)` })),
        { duration: 1600, easing: 'ease-out' },
      )
      mood('oh')
      crew.panic()
      svg.querySelectorAll('.mask').forEach((m, k) =>
        m.animate([{ opacity: 0, transform: 'translateY(-60px)' }, { opacity: 1, transform: 'translateY(10px)', offset: 0.7 }, { opacity: 1, transform: 'translateY(0px)' }], {
          duration: 500,
          delay: 200 + (k % 7) * 40,
          fill: 'forwards',
          easing: 'ease-in',
        }),
      )
      const door = q('.bin-door')
      Object.assign(door.style, { transformBox: 'fill-box', transformOrigin: '0% 0%' })
      door.animate([{ transform: 'skewY(0deg) scaleY(1)' }, { transform: 'skewY(-14deg) scaleY(.35)' }], { duration: 300, delay: 300, fill: 'forwards' })
      const bag = h('rect', { x: 60, y: 130, width: 120, height: 80, rx: 10, fill: '#C8111C' }, fx)
      bag.animate(
        [{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(160px,560px) rotate(40deg)', offset: 0.8 }, { transform: 'translate(170px,520px) rotate(48deg)', offset: 0.9 }, { transform: 'translate(175px,560px) rotate(52deg)' }],
        { duration: 1000, delay: 450, fill: 'forwards', easing: 'ease-in' },
      )
      ui.toast('Turbulences !')
      await wait(2600)
      mood('sad')
      await crew.shake()
      svg.querySelectorAll('.mask').forEach((m) => m.getAnimations().forEach((a) => a.cancel()))
      door.getAnimations().forEach((a) => a.cancel())
      bag.remove()
      crew.rest()
      crew.mood('happy')
      mood('neutral')
    },

    async finish() {
      ui.banner('Atterrissage · applaudissements !')
      svg.querySelectorAll('.win').forEach((w) => w.animate([{ fill: '#BFD3EA' }, { fill: '#9AA58E' }], { duration: 1500, fill: 'forwards' }))
      await wait(1500)
      cabin.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(18px)' }, { transform: 'translateY(-6px)' }, { transform: 'translateY(0)' }], { duration: 500 })
      await wait(500)
      mood('happy')
      crew.cheer()
      pax.forEach((p) => {
        const hands = p.querySelector('.sp-hands')
        hands.setAttribute('opacity', 1)
        const l = p.querySelector('.hl')
        const r = p.querySelector('.hr')
        const d = 180 + rand(0, 80)
        l.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }], { duration: d, iterations: 12 })
        r.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(0)' }], { duration: d, iterations: 12 })
        hands.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-30px)' }], { duration: 300, fill: 'forwards' })
      })
      await wait(2600)
    },
  }
}
