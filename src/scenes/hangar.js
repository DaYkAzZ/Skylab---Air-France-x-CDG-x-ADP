// Hangar SkyLab : une seule scène 2.5D de N baies (une par métier), parcourue en travelling.
// Trois plans en parallaxe (fond = portes ouvertes sur l'aire de trafic, milieu = sol, charpente et
// ateliers, avant = palans et servantes d'outils). La baie active s'allume et joue sa propre
// animation en boucle ; les autres restent dans la pénombre et à l'arrêt.
// Voir docs/scenes-animations.md (section Hangar).
import './scenes.css'
import { h, sparkles, wait } from './fx.js'
import { planeDefs, planeSvg } from './flight.js'
import { place, SKIN } from './people.js'
import { yellowSign } from './cdg.js'

export const BAY_W = 1600
const PAR = { back: 0.55, mid: 1, front: 1.3 }
const STOP = Symbol('stop')
const f = (n) => Math.round(n * 10) / 10
const PAN = 'transform 1.5s cubic-bezier(.65,0,.25,1)'

const anim = (el, frames, o = {}) => el.animate(frames, { duration: 400, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards', ...o })
const cancelAll = (...els) => els.forEach((e) => e?.getAnimations().forEach((a) => a.cancel()))

// ---------- Boucle d'animation d'une baie ----------
// cycle(step) : chaque étape passe par step(promise), qui interrompt la boucle dès que la baie est quittée.
function runner(cycle, reset, { onStart, onStop } = {}) {
  let tok = null
  return {
    start() {
      if (tok) return
      const t = (tok = { alive: true })
      const step = (p) =>
        Promise.resolve(p).then((v) => {
          if (!t.alive) throw STOP
          return v
        })
      onStart?.()
      ;(async () => {
        try {
          while (t.alive) {
            reset()
            await cycle(step)
          }
        } catch (e) {
          if (e !== STOP && e?.name !== 'AbortError') console.error(e)
        }
      })()
    },
    stop() {
      if (!tok) return
      tok.alive = false
      tok = null
      onStop?.()
      reset()
    },
  }
}

// Contrôleur dont les promesses interrompues (baie quittée en pleine animation) ne remontent pas en erreur.
const METHODS = ['pose', 'rest', 'walk', 'nod', 'shake', 'wave', 'cheer', 'panic', 'jump']
function placeQ(...args) {
  const c = place(...args)
  for (const m of METHODS) {
    const orig = c[m]
    c[m] = (...a) => {
      const p = orig(...a)
      p?.catch?.(() => {})
      return p
    }
  }
  return c
}

// Personnage qui se déplace le long du sol : x en unités de scène, retournement optionnel.
function walker(layer, x0, y, s, opts) {
  const c = placeQ(layer, x0, y, s, opts)
  let cur = x0
  let flip = false
  const tf = (x, fl) => `translateX(${f((x - x0) / s)}px)${fl ? ' scaleX(-1)' : ''}`
  c.set = (x, fl = false) => {
    cancelAll(c.mover)
    cur = x
    flip = fl
    c.mover.style.transform = tf(x, fl)
  }
  c.go = (x, speed = 280, fl = flip) => {
    const d = (Math.abs(x - cur) / speed) * 1000
    c.walk(true, 1)
    const a = c.mover.animate([{ transform: tf(cur, fl) }, { transform: tf(x, fl) }], { duration: d, fill: 'forwards' })
    cur = x
    flip = fl
    const p = a.finished.then(() => c.walk(false))
    p.catch(() => {})
    return p
  }
  c.reset = () => {
    c.walk(false)
    c.mood('neutral')
    c.set(x0)
  }
  return c
}

const LOOKS = [
  { skin: SKIN.light, hair: 'brown', hairStyle: 'long', top: '#1F8A84' },
  { skin: SKIN.deep, hair: 'black', hairStyle: 'curly', top: '#B04A2F', pants: '#2B3245' },
  { skin: SKIN.tan, hair: 'black', hairStyle: 'short', top: '#5D6B85' },
]

function bagMarkup(color) {
  return `<g class="vis-bag">
    <path d="M-52,-78 L-28,-104" stroke="#2A2E36" stroke-width="4"/>
    <rect x="-94" y="-80" width="48" height="74" rx="7" fill="${color}"/>
    <rect x="-94" y="-56" width="48" height="5" fill="rgba(0,0,0,.18)"/>
    <circle cx="-84" cy="-3" r="5" fill="#16181E"/><circle cx="-56" cy="-3" r="5" fill="#16181E"/></g>`
}

function cone(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7,-40 L7,-40 L16,0 L-16,0 Z" fill="#FF6A1A"/><path d="M-10,-24 L10,-24 L12,-16 L-12,-16 Z" fill="#F4F4F1"/><rect x="-20" y="-2" width="40" height="6" rx="2" fill="#E2531A"/></g>`
}

// =====================================================================
// Baies (repère local 0..1600 × 0..900, sol du hangar à partir de y = 600)
// =====================================================================

// ---------- Escale : comptoir école ----------
function bayCheckin(g) {
  const posts = [300, 470, 640].map((x) => `<rect x="${x - 3}" y="742" width="6" height="74" fill="#8A909B"/><ellipse cx="${x}" cy="816" rx="16" ry="4" fill="#5A606B"/><circle cx="${x}" cy="742" r="5" fill="#C9CCD3"/>`).join('')
  g.innerHTML = `
  ${yellowSign(380, 440, 'ENREGISTREMENT · CHECK-IN', 'E', 440)}
  <g transform="translate(880 430)">
    <rect width="440" height="200" fill="#0A1A4A"/><rect width="440" height="36" fill="#051039"/>
    <text x="16" y="24" font-family="'B612 Mono', monospace" font-weight="700" font-size="16" fill="#FFC72C">AF 006 · NEW YORK JFK · 10:40</text>
    <text x="16" y="78" font-family="Archivo, Arial" font-weight="800" font-size="30" fill="#F2F3F7">COUNTER 12</text>
    <text x="16" y="108" font-family="'B612 Mono', monospace" font-size="14" fill="#8F96B3">ECONOMY · PREMIUM · BAG DROP</text>
    <rect y="196" width="440" height="4" fill="#D7141F"/>
  </g>
  <path d="M300,770 L470,770 L640,770" stroke="#28297D" stroke-width="7" fill="none"/>${posts}
  <g class="L-agent"></g>
  <rect x="944" y="630" width="32" height="22" fill="#FFFFFF" class="ck-pass"/><rect x="944" y="630" width="32" height="4" fill="#D7141F" class="ck-pass-s"/>
  <rect x="932" y="640" width="56" height="18" rx="3" fill="#2A2E36"/>
  <rect x="1010" y="598" width="64" height="44" rx="3" fill="#1F2A44" class="ck-scr"/><text x="1042" y="626" text-anchor="middle" font-family="'B612 Mono', monospace" font-size="10" fill="#F2F3F7">WELCOME</text>
  <rect x="1036" y="642" width="12" height="10" fill="#2A2E36"/>
  <rect x="910" y="650" width="300" height="16" fill="#C9C3B8"/>
  <rect x="918" y="666" width="284" height="148" fill="#ECE8E0"/><rect x="918" y="760" width="284" height="8" fill="#0A1A4A"/><rect x="918" y="768" width="284" height="4" fill="#D7141F"/>
  <rect x="800" y="776" width="112" height="30" rx="3" fill="#3A3F4B"/><line x1="806" y1="780" x2="906" y2="780" stroke="#6B717C" stroke-width="4" stroke-dasharray="6 16" class="hg-roll"/>
  <rect x="812" y="806" width="88" height="8" fill="#2A2E36"/>
  <rect x="846" y="738" width="60" height="26" rx="2" fill="#111216"/><text class="ck-kg" x="876" y="756" text-anchor="middle" font-family="'B612 Mono', monospace" font-size="12" fill="#3DDC84">0.0 KG</text>
  <g class="L-bag"></g>
  <g class="L-vis"></g>
  <g class="fx"></g>`
  const q = (s) => g.querySelector(s)
  const agent = placeQ(q('.L-agent'), 1080, 812, 1.1, { role: 'agent', skin: SKIN.brown, hairStyle: 'bun', skirt: true, flip: true })
  const vis = LOOKS.map((o, i) => {
    const c = walker(q('.L-vis'), 740, 856, 1.12, { ...o, itemF: '<rect x="-7" y="-10" width="15" height="20" rx="2" fill="#051039"/>' })
    c.mover.insertAdjacentHTML('afterbegin', bagMarkup(['#C8111C', '#28297D', '#B07B4E'][i]))
    c.bag = c.mover.querySelector('.vis-bag')
    return c
  })
  const beltBag = h('g', {}, q('.L-bag'))
  beltBag.innerHTML = `<g transform="scale(1.12)"><rect x="-24" y="-74" width="48" height="74" rx="7" fill="#C8111C"/><rect x="-24" y="-50" width="48" height="5" fill="rgba(0,0,0,.18)"/></g>`
  const pass = [q('.ck-pass'), q('.ck-pass-s')]
  const scr = q('.ck-scr')
  const kg = q('.ck-kg')
  const fx = q('.fx')
  let k = 0
  const reset = () => {
    vis.forEach((v) => {
      v.reset()
      v.set(-300)
      v.bag.style.opacity = 1
    })
    agent.rest(150)
    agent.mood('neutral')
    cancelAll(beltBag, scr, ...pass)
    beltBag.style.opacity = 0
    kg.textContent = '0.0 KG'
  }
  return runner(async (step) => {
    const v = vis[k++ % vis.length]
    beltBag.querySelector('rect').setAttribute('fill', v.bag.querySelector('rect').getAttribute('fill'))
    v.set(120)
    await step(v.go(740, 300))
    v.mood('happy')
    agent.mood('happy')
    await step(agent.wave(1))
    await step(v.pose({ armF: [-80, -12] }, 350))
    await step(agent.nod())
    anim(scr, [{ fill: '#1F2A44' }, { fill: '#138A4B' }], { duration: 300 })
    await step(v.pose({ armF: [0, 0] }, 300))
    v.bag.style.opacity = 0
    beltBag.style.opacity = 1
    await step(anim(beltBag, [{ transform: 'translate(680px,856px)' }, { transform: 'translate(780px,690px)', offset: 0.5 }, { transform: 'translate(856px,778px)' }], { duration: 650, easing: 'ease-in-out' }).finished)
    kg.textContent = `${(14 + Math.random() * 8).toFixed(1)} KG`
    await step(wait(500))
    anim(beltBag, [{ transform: 'translate(856px,778px)' }, { transform: 'translate(930px,760px) scale(.5)', opacity: 0 }], { duration: 800 })
    pass.forEach((p) => anim(p, [{ transform: 'translateY(0)' }, { transform: 'translateY(-26px)' }], { duration: 500 }))
    await step(wait(500))
    await step(agent.pose({ armF: [-78, -14] }, 350))
    pass.forEach((p) => anim(p, [{ transform: 'translateY(-26px)', opacity: 1 }, { transform: 'translate(-170px,-40px)', opacity: 0 }], { duration: 500 }))
    await step(wait(450))
    sparkles(fx, 790, 600, 14)
    agent.pose({ armF: [0, 0] }, 300)
    await step(v.cheer())
    await step(wait(250))
    await step(v.go(-260, 320, true))
    await step(wait(500))
  }, reset)
}

// ---------- Sûreté : portique et rayons X ----------
function baySecurity(g) {
  const curtain = Array.from({ length: 9 }, (_, i) => `<rect x="${964 + i * 24}" y="694" width="20" height="74" fill="${i % 2 ? '#2E323B' : '#262A32'}"/>`).join('')
  g.innerHTML = `
  ${yellowSign(260, 440, 'CONTRÔLE SÛRETÉ · SECURITY', 'S', 440)}
  <g transform="translate(1250 520)">
    <rect x="56" y="90" width="10" height="200" fill="#5A606B"/>
    <rect width="150" height="96" rx="4" fill="#2A2E36"/><rect class="sc-scr" x="8" y="8" width="134" height="80" fill="#0E2A4A"/>
    <path d="M28,70 L40,34 L110,34 L122,70 Z" fill="#E07B22" opacity=".85"/><rect x="52" y="44" width="22" height="16" rx="3" fill="#3DDC84" opacity=".8"/><circle cx="96" cy="54" r="8" fill="#5C7FD8"/>
    <text class="sc-ok" x="75" y="24" text-anchor="middle" font-family="'B612 Mono', monospace" font-weight="700" font-size="13" fill="#3DDC84" opacity="0">CLEAR</text>
  </g>
  <rect x="820" y="768" width="580" height="16" rx="3" fill="#3A3F4B"/><line x1="826" y1="771" x2="1394" y2="771" stroke="#6B717C" stroke-width="4" stroke-dasharray="6 16" class="hg-roll"/>
  <rect x="840" y="784" width="10" height="40" fill="#2A2E36"/><rect x="1370" y="784" width="10" height="40" fill="#2A2E36"/>
  <g class="L-trays"></g>
  <rect x="930" y="606" width="280" height="182" rx="12" fill="#D9DCE2"/><rect x="930" y="606" width="280" height="24" rx="10" fill="#C3C8D0"/>
  <rect x="950" y="690" width="240" height="80" fill="#1A1D24"/>${curtain}
  <text x="1070" y="664" text-anchor="middle" font-family="Archivo, Arial" font-weight="800" font-size="22" fill="#3A3F4B" letter-spacing="3">X-RAY</text>
  <rect x="1160" y="644" width="22" height="22" fill="#FFC72C"/><circle cx="1171" cy="655" r="5" fill="#16181E"/>
  <path d="M590,546 L668,560 L668,572 L590,558 Z" fill="#8A909B"/>
  <rect x="592" y="550" width="16" height="262" fill="#A7B0BC"/>
  <circle class="sc-light" cx="630" cy="548" r="10" fill="#8A909B"/>
  <g class="L-agent"></g>
  <g class="L-vis"></g>
  <rect x="648" y="566" width="22" height="290" fill="#C3C8D0"/><rect x="648" y="566" width="6" height="290" fill="#E6E9EE"/>
  <g class="fx"></g>`
  const q = (s) => g.querySelector(s)
  const agent = placeQ(q('.L-agent'), 820, 812, 1.05, { role: 'security', skin: SKIN.light, hairStyle: 'short', hair: 'brown', flip: true })
  const vis = LOOKS.map((o) => walker(q('.L-vis'), 640, 858, 1.12, o))
  const trays = ['#C8111C', '#16181E', '#1F8A84'].map((col) => {
    const t = h('g', {}, q('.L-trays'))
    t.innerHTML = `<rect x="0" y="-12" width="90" height="14" rx="3" fill="#8A909B"/><rect x="12" y="-36" width="${40 + Math.random() * 20}" height="26" rx="5" fill="${col}"/>`
    t.style.transform = 'translate(820px,768px)'
    return t
  })
  const light = q('.sc-light')
  const ok = q('.sc-ok')
  const fx = q('.fx')
  let k = 0
  let loops = []
  const reset = () => {
    vis.forEach((v) => {
      v.reset()
      v.set(-300)
    })
    agent.rest(150)
    agent.mood('neutral')
    cancelAll(light, ok)
  }
  return runner(
    async (step) => {
      const v = vis[k++ % vis.length]
      v.set(80)
      await step(v.go(540, 300))
      anim(light, [{ fill: '#8A909B' }, { fill: '#FF2A2A' }], { duration: 150 })
      await step(v.go(640, 160))
      await step(wait(350))
      anim(light, [{ fill: '#FF2A2A' }, { fill: '#3DDC84' }], { duration: 150 })
      sparkles(fx, 630, 548, 8)
      ok.animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }], { duration: 700, fill: 'forwards' })
      agent.mood('happy')
      v.mood('happy')
      await step(agent.pose({ armF: [-70, -40] }, 350))
      await step(agent.nod())
      await step(wait(250))
      agent.pose({ armF: [0, 0] }, 300)
      await step(v.go(1750, 300))
      await step(wait(300))
    },
    reset,
    {
      onStart() {
        loops = trays.map((t, i) =>
          t.animate(
            [
              { transform: 'translate(820px,768px)', opacity: 0 },
              { transform: 'translate(860px,768px)', opacity: 1, offset: 0.06 },
              { transform: 'translate(1290px,768px)', opacity: 1, offset: 0.94 },
              { transform: 'translate(1330px,768px)', opacity: 0 },
            ],
            { duration: 7200, iterations: Infinity, delay: -i * 2400 },
          ),
        )
      },
      onStop() {
        loops.forEach((a) => a.cancel())
      },
    },
  )
}

// ---------- Piste : avion au hangar, placeur et train de chariots ----------
function bayRamp(g) {
  const WAND = '<rect x="-4" y="-2" width="8" height="48" rx="4" fill="#FF6A1A"/><rect x="-4" y="30" width="8" height="16" rx="4" fill="#FFD2B0"/>'
  const cart = (x, c1, c2) => `<g transform="translate(${x} 0)"><rect x="8" y="-56" width="30" height="40" rx="5" fill="${c1}"/><rect x="42" y="-62" width="34" height="46" rx="5" fill="${c2}"/><rect x="80" y="-50" width="28" height="34" rx="5" fill="#16181E"/><rect x="0" y="-18" width="120" height="18" rx="3" fill="#8A909B"/><circle cx="22" cy="4" r="10" fill="#16181E"/><circle cx="98" cy="4" r="10" fill="#16181E"/><rect x="-18" y="-8" width="20" height="5" fill="#6B717C"/></g>`
  g.innerHTML = `
  <defs>${planeDefs('hg')}</defs>
  <ellipse cx="720" cy="812" rx="500" ry="20" fill="#000" opacity=".22"/>
  <g transform="translate(720 658) scale(2.5)">${planeSvg('hg', 'partner')}</g>
  <g transform="translate(1110 650)"><line x1="0" y1="0" x2="0" y2="16" stroke="#2A2E36" stroke-width="2"/><g class="bob"><rect x="-7" y="14" width="14" height="46" fill="#D7141F"/><text x="3" y="58" transform="rotate(-90 3 58)" font-family="Hind, Arial" font-weight="700" font-size="9" fill="#fff">REMOVE BEFORE FLIGHT</text></g></g>
  <rect x="742" y="806" width="16" height="10" fill="#FFC72C"/><rect x="1032" y="806" width="16" height="10" fill="#FFC72C"/>
  ${cone(250, 860, 1.1)}${cone(1220, 862, 1.1)}
  <g class="L-ppl"></g>
  <g class="L-tug"><g class="tug-train">
    <rect x="0" y="-48" width="120" height="48" rx="8" fill="#FFC72C"/><rect x="14" y="-88" width="56" height="42" rx="4" fill="#2A2E36"/><rect x="20" y="-82" width="44" height="26" rx="2" fill="#8FA3BF"/>
    <circle cx="26" cy="4" r="13" fill="#16181E"/><circle cx="96" cy="4" r="13" fill="#16181E"/>
    <g transform="translate(-150 0)">${cart(0, '#C8111C', '#28297D')}</g><g transform="translate(-290 0)">${cart(0, '#1F8A84', '#B07B4E')}</g>
  </g></g>`
  g.querySelector('.gear')?.setAttribute('opacity', '1')
  const q = (s) => g.querySelector(s)
  const tug = q('.tug-train')
  q('.L-tug').setAttribute('transform', 'translate(0 884)')
  const agent = placeQ(q('.L-ppl'), 420, 850, 1.1, { role: 'ramp', skin: SKIN.tan, hairStyle: 'short' })
  const marsh = placeQ(q('.L-ppl'), 1330, 852, 1.12, { role: 'marshaller', skin: SKIN.brown, hairStyle: 'short', flip: true, itemF: WAND, itemB: WAND })
  let loop = null
  const reset = () => {
    marsh.rest(150)
    agent.rest(150)
    marsh.mood('neutral')
  }
  const UP = { armF: [-170, -10], armB: [170, 10] }
  return runner(
    async (step) => {
      await step(marsh.pose(UP, 400))
      for (let i = 0; i < 3; i++) {
        await step(marsh.pose({ armF: [-150, -70], armB: [150, 70] }, 260))
        await step(marsh.pose(UP, 260))
      }
      await step(wait(200))
      for (let i = 0; i < 2; i++) {
        await step(marsh.pose({ armF: [-45, 0], armB: [45, 0] }, 320))
        await step(marsh.pose({ armF: [-12, 0], armB: [12, 0] }, 320))
      }
      await step(marsh.pose({ armF: [-165, -62], armB: [165, 62] }, 320))
      await step(wait(900))
      marsh.mood('happy')
      agent.mood('happy')
      await step(Promise.all([marsh.rest(350), agent.wave(2)]))
      await step(marsh.nod())
      await step(wait(1200))
    },
    reset,
    {
      onStart() {
        loop = tug.animate([{ transform: 'translateX(-500px)' }, { transform: 'translateX(2200px)' }], { duration: 15000, iterations: Infinity, delay: -6000 })
      },
      onStop() {
        loop?.cancel()
      },
    },
  )
}

// ---------- Cabine : maquette de cabine (cabin trainer) ----------
function bayCabin(g) {
  const seats = [470, 560, 650, 740, 830, 920]
  const pax = [
    [SKIN.light, '#4A2F21', '#1F8A84'],
    [SKIN.deep, '#1D1A19', '#B04A2F'],
    [SKIN.tan, '#9A9A9A', '#5D6B85'],
    [SKIN.brown, '#1D1A19', '#C9A15B'],
    [SKIN.light, '#C9A15B', '#28297D'],
    [SKIN.tan, '#1D1A19', '#8E1F2B'],
  ]
  const rows = seats
    .map((x, i) => {
      const [skin, hair, top] = pax[i]
      return `<g transform="translate(${x} 0)">
      <g class="bob" style="animation-delay:${-i * 0.7}s">
        <rect x="6" y="650" width="34" height="56" rx="10" fill="${top}"/>
        <circle cx="26" cy="636" r="17" fill="${skin}"/><path d="M9,632 C8,612 40,610 43,630 C34,622 20,622 9,632 Z" fill="${hair}"/>
      </g>
      <rect x="-6" y="606" width="24" height="122" rx="9" fill="#16267A"/><rect x="-4" y="606" width="20" height="18" rx="6" fill="#F4F4F1"/>
      <rect x="-2" y="700" width="62" height="18" rx="6" fill="#16267A"/><rect x="34" y="718" width="8" height="26" fill="#3A3F4B"/>
    </g>`
    })
    .join('')
  const windows = Array.from({ length: 10 }, (_, i) => `<rect x="${448 + i * 78}" y="548" width="26" height="38" rx="13" fill="#9FC3E6" stroke="#CFC7B4" stroke-width="3"/>`).join('')
  g.innerHTML = `
  <polygon points="250,862 380,792 392,792 262,862" fill="#5A606B"/>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="${262 + i * 24}" y="${848 - i * 13}" width="30" height="5" fill="#8A909B"/>`).join('')}
  <line x1="256" y1="790" x2="384" y2="722" stroke="#FFC72C" stroke-width="5"/>
  ${[420, 820, 1220].map((x) => `<rect x="${x - 12}" y="800" width="24" height="64" fill="#3A3F4B"/>`).join('')}
  <rect x="370" y="790" width="910" height="18" fill="#5A606B"/>
  <rect x="360" y="418" width="930" height="376" rx="150" fill="#F4F4F1" stroke="#C9CCD3" stroke-width="4"/>
  <rect x="410" y="462" width="830" height="292" rx="110" fill="#EDE6D6"/>
  <path d="M440,478 L1210,478 L1210,520 L440,520 Z" fill="#DCD4C2"/>${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<rect x="${440 + i * 90}" y="478" width="2" height="42" fill="#C7BEA9"/>`).join('')}
  <rect class="cb-belt" x="690" y="526" width="44" height="16" rx="3" fill="#3A3F4B"/><text x="712" y="538" text-anchor="middle" font-family="Hind, Arial" font-weight="700" font-size="11" fill="#FFC72C" class="cb-belt-t" opacity=".25">⎈ ✈</text>
  ${windows}
  <rect x="1176" y="486" width="46" height="18" rx="2" fill="#138A4B" class="blink" style="animation-duration:2.4s"/><text x="1199" y="500" text-anchor="middle" font-family="Archivo, Arial" font-weight="800" font-size="12" fill="#fff">EXIT</text>
  <rect x="412" y="744" width="826" height="10" fill="#6B5B4B"/>
  ${rows}
  <g class="L-crew"></g>
  <rect x="360" y="764" width="930" height="6" fill="#051039"/><rect x="360" y="770" width="930" height="3" fill="#D7141F"/>
  <text x="1260" y="788" text-anchor="end" font-family="'B612 Mono', monospace" font-weight="700" font-size="12" fill="#051039">CABIN TRAINER · A350</text>
  <g class="fx"></g>`
  const q = (s) => g.querySelector(s)
  const MASK = '<g class="cb-mask"><path d="M-10,-4 C-10,10 10,10 10,-4 Z" fill="#FFC72C"/><path d="M0,-4 L0,-60" stroke="#F4F4F1" stroke-width="1.5"/></g>'
  const crew = placeQ(q('.L-crew'), 1120, 748, 0.95, { role: 'crew', skin: SKIN.light, hair: 'blond', hairStyle: 'bun', skirt: true, flip: true, itemF: MASK })
  const mask = q('.cb-mask')
  const beltT = q('.cb-belt-t')
  const fx = q('.fx')
  const reset = () => {
    crew.rest(150)
    crew.mood('neutral')
    cancelAll(mask, beltT)
    mask.style.opacity = 0
  }
  return runner(async (step) => {
    crew.mood('happy')
    anim(beltT, [{ opacity: 0.25 }, { opacity: 1 }], { duration: 200 })
    await step(wait(400))
    await step(crew.pose({ armF: [-90, 0], armB: [90, 0] }, 420))
    await step(wait(700))
    await step(crew.pose({ armF: [-80, -30], armB: [0, 0] }, 380))
    await step(wait(500))
    anim(mask, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 })
    await step(crew.pose({ armF: [-165, -20] }, 420))
    await step(wait(400))
    await step(crew.pose({ armF: [-70, -115] }, 420))
    await step(wait(800))
    anim(mask, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 })
    await step(crew.pose({ armF: [-30, -75], armB: [-30, -75] }, 380))
    await step(wait(700))
    await step(crew.rest(380))
    sparkles(fx, 700, 600, 10)
    await step(crew.nod())
    anim(beltT, [{ opacity: 1 }, { opacity: 0.25 }], { duration: 200 })
    await step(wait(1400))
  }, reset)
}

// ---------- Pilote / ATC : simulateur de vol sur vérins ----------
function bayFlight(g) {
  const B = [610, 690, 780, 860, 950, 1030]
  const T = [-170, -95, -35, 35, 95, 170]
  const PERM = [1, 0, 3, 2, 5, 4]
  const P = [820, 560]
  g.innerHTML = `
  <defs><clipPath id="hg-ws"><path d="M118,-112 L188,-84 L196,-14 L118,-14 Z"/></clipPath></defs>
  <g transform="translate(1090 0)">
    <rect x="0" y="606" width="190" height="14" fill="#5A606B"/>
    ${[0, 60, 120, 180].map((x) => `<rect x="${x}" y="540" width="5" height="70" fill="#FFC72C"/>`).join('')}<rect x="0" y="540" width="185" height="5" fill="#FFC72C"/><rect x="0" y="572" width="185" height="4" fill="#FFC72C"/>
    <rect x="12" y="620" width="16" height="200" fill="#3A3F4B"/><rect x="164" y="620" width="16" height="200" fill="#3A3F4B"/>
    <polygon points="180,620 196,620 320,830 304,830" fill="#5A606B"/>
    <circle cx="182" cy="532" r="9" fill="#FF9F1A" class="blink"/>
    <rect x="36" y="660" width="120" height="34" rx="3" fill="#111216"/><text x="96" y="683" text-anchor="middle" font-family="'B612 Mono', monospace" font-weight="700" font-size="13" fill="#FF2A2A" class="blink" style="animation-duration:1.6s">MOTION ON</text>
  </g>
  <rect x="560" y="804" width="520" height="18" rx="3" fill="#2A2E36"/>
  <g class="fs-legs">${B.map(() => '<line stroke="#9AA3AE" stroke-width="16" stroke-linecap="round"/><line stroke="#D9DEE5" stroke-width="5" stroke-linecap="round"/>').join('')}</g>
  <g class="fs-cab">
    <rect x="-200" y="40" width="400" height="26" rx="6" fill="#5A606B"/>
    <ellipse cx="-10" cy="-150" rx="170" ry="34" fill="#D9DEE5"/>
    <rect x="-212" y="-150" width="400" height="196" rx="36" fill="#EEF0F3" stroke="#B9C0CA" stroke-width="3"/>
    <path d="M180,-120 C214,-100 222,-40 200,40 L170,40 L170,-120 Z" fill="#E2E6EC"/>
    <g clip-path="url(#hg-ws)"><g class="fs-view">
      <rect x="-200" y="-400" width="800" height="350" fill="#6E9BD1"/><rect x="-200" y="-50" width="800" height="300" fill="#5B7F4A"/>
      <polygon points="150,-50 166,-50 230,60 90,60" fill="#3A3F4B"/><line x1="158" y1="-48" x2="158" y2="60" stroke="#F4F4F1" stroke-width="3" stroke-dasharray="8 10" class="hg-roll"/>
    </g></g>
    <path d="M118,-112 L188,-84 L196,-14 L118,-14 Z" fill="none" stroke="#2A2E36" stroke-width="5"/>
    <rect x="-212" y="0" width="408" height="10" fill="#051039"/><rect x="-212" y="10" width="408" height="4" fill="#D7141F"/>
    <text x="-190" y="-118" font-family="'B612 Mono', monospace" font-weight="700" font-size="14" fill="#051039">FULL FLIGHT SIMULATOR · A350</text>
    <rect x="-190" y="-96" width="40" height="76" rx="4" fill="none" stroke="#B9C0CA" stroke-width="3"/>
  </g>
  <g class="L-ppl"></g>`
  const q = (s) => g.querySelector(s)
  const cab = q('.fs-cab')
  const view = q('.fs-view')
  const legs = [...q('.fs-legs').children]
  const pilot = placeQ(q('.L-ppl'), 450, 852, 1.12, { role: 'pilot', skin: SKIN.tan, hairStyle: 'short', itemF: '<rect x="-8" y="-12" width="18" height="24" rx="2" fill="#F4F4F1" stroke="#8A909B"/>' })
  const tutor = placeQ(q('.L-ppl'), 1200, 606, 0.82, { role: 'pilot', skin: SKIN.light, hair: 'grey', hairStyle: 'short', flip: true })
  let raf = 0
  let t0 = 0
  function frame(now) {
    const t = (now - t0) / 1000
    const rot = 3.2 * Math.sin(t * 0.8) + 1.4 * Math.sin(t * 2.1)
    const heave = 12 * Math.sin(t * 1.3)
    const a = (rot * Math.PI) / 180
    const [cx, cy] = [P[0], P[1] + heave]
    cab.setAttribute('transform', `translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})`)
    view.setAttribute('transform', `rotate(${f(-rot * 2.5)} 158 -60) translate(0 ${f(rot * 4)})`)
    B.forEach((bx, i) => {
      const tx = T[PERM[i]]
      const ty = 60
      const x2 = cx + tx * Math.cos(a) - ty * Math.sin(a)
      const y2 = cy + tx * Math.sin(a) + ty * Math.cos(a)
      for (const l of [legs[i * 2], legs[i * 2 + 1]]) {
        l.setAttribute('x1', bx)
        l.setAttribute('y1', 806)
        l.setAttribute('x2', f(x2))
        l.setAttribute('y2', f(y2))
      }
    })
    raf = requestAnimationFrame(frame)
  }
  frame((t0 = performance.now()))
  cancelAnimationFrame(raf)
  const reset = () => {
    pilot.rest(150)
    tutor.rest(150)
    pilot.mood('neutral')
  }
  return runner(
    async (step) => {
      await step(wait(1200))
      await step(pilot.pose({ armF: [-60, -50] }, 400))
      await step(pilot.nod())
      await step(wait(600))
      await step(pilot.pose({ armF: [0, 0] }, 400))
      pilot.mood('happy')
      tutor.mood('happy')
      await step(Promise.all([tutor.wave(2), pilot.nod()]))
      await step(wait(2000))
    },
    reset,
    {
      onStart() {
        t0 = performance.now()
        raf = requestAnimationFrame(frame)
      },
      onStop() {
        cancelAnimationFrame(raf)
      },
    },
  )
}

// ---------- Recrutement : bureau d'entretien vitré ----------
function bayCareer(g) {
  const mull = [830, 1020].map((x) => `<rect x="${x - 4}" y="470" width="8" height="350" fill="#2A303B"/>`).join('')
  g.innerHTML = `
  ${yellowSign(110, 440, 'RECRUTEMENT · INTERVIEWS', 'R', 390)}
  <rect x="530" y="448" width="680" height="26" fill="#2A303B"/><text x="870" y="467" text-anchor="middle" font-family="'B612 Mono', monospace" font-weight="700" font-size="14" fill="#FFC72C" letter-spacing="2">SKYLAB · CAREER CENTRE</text>
  <rect x="540" y="474" width="660" height="346" fill="#DDE3EA"/>
  <rect x="580" y="510" width="230" height="130" rx="4" fill="#111216"/>
  <text x="598" y="546" font-family="Archivo, Arial" font-weight="800" font-size="24" fill="#FFC72C">NOW HIRING</text>
  ${['Ground staff', 'Cabin crew', 'Ramp agents', 'Security officers'].map((t, i) => `<text x="598" y="${572 + i * 18}" font-family="Hind, Arial" font-size="14" fill="#F2F3F7">· ${t}</text>`).join('')}
  <g transform="translate(985 540)"><circle r="30" fill="#F4F4F1" stroke="#2A303B" stroke-width="5"/><g class="cr-hand"><rect x="-2" y="-26" width="4" height="28" fill="#16181E"/></g><rect x="-2" y="-2" width="18" height="4" fill="#16181E"/></g>
  <g class="L-ppl"></g>
  <rect x="840" y="706" width="230" height="12" fill="#8A6A4A"/><rect x="852" y="718" width="8" height="96" fill="#5A606B"/><rect x="1050" y="718" width="8" height="96" fill="#5A606B"/>
  <path d="M900,706 L950,706 L958,676 L912,676 Z" fill="#2A2E36"/><rect x="896" y="704" width="70" height="4" fill="#5A606B"/>
  <g class="cr-stamp" opacity="0"><g transform="translate(960 640) rotate(-8)">
    <rect x="-80" y="-30" width="160" height="60" rx="6" fill="#F4F4F1" stroke="#138A4B" stroke-width="5"/>
    <text x="0" y="12" text-anchor="middle" font-family="Archivo, Arial" font-weight="900" font-size="30" fill="#138A4B" letter-spacing="3">HIRED</text></g></g>
  <rect x="640" y="474" width="560" height="346" fill="#BFD3E8" opacity=".16"/>
  <rect x="540" y="474" width="8" height="346" fill="#2A303B"/><rect x="636" y="474" width="8" height="346" fill="#2A303B"/>${mull}<rect x="1196" y="474" width="8" height="346" fill="#2A303B"/>
  <path d="M700,500 L760,500 L700,560 Z" fill="#FFFFFF" opacity=".25"/><path d="M880,500 L920,500 L880,540 Z" fill="#FFFFFF" opacity=".2"/>
  <rect x="530" y="818" width="680" height="10" fill="#2A303B"/>
  <g class="fx"></g>`
  const q = (s) => g.querySelector(s)
  q('.cr-hand').style.transformOrigin = '0px 0px'
  q('.cr-hand').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 20000, iterations: Infinity })
  const recruiter = placeQ(q('.L-ppl'), 1110, 816, 1.05, { role: 'passenger', top: '#2E3A55', pants: '#2E3A55', skin: SKIN.light, hair: 'grey', hairStyle: 'short', flip: true })
  const cands = LOOKS.map((o) => walker(q('.L-ppl'), 830, 822, 1.08, { ...o, top: ['#0A1A4A', '#3B3F4A', '#28297D'][LOOKS.indexOf(o)] }))
  const stamp = q('.cr-stamp')
  stamp.style.transformBox = 'fill-box'
  stamp.style.transformOrigin = 'center'
  const fx = q('.fx')
  let k = 0
  const reset = () => {
    cands.forEach((c) => {
      c.reset()
      c.set(-300)
    })
    recruiter.rest(150)
    recruiter.mood('neutral')
    cancelAll(stamp)
  }
  return runner(async (step) => {
    const c = cands[k++ % cands.length]
    c.set(260)
    await step(c.go(830, 280))
    recruiter.mood('happy')
    await step(recruiter.wave(1))
    c.mood('happy')
    await step(Promise.all([c.pose({ armF: [-78, -8] }, 360), recruiter.pose({ armF: [-78, -8] }, 360)]))
    for (let i = 0; i < 3; i++) await step(Promise.all([c.pose({ armF: [-70, -20] }, 140), recruiter.pose({ armF: [-70, -20] }, 140)]).then(() => Promise.all([c.pose({ armF: [-84, 0] }, 140), recruiter.pose({ armF: [-84, 0] }, 140)])))
    await step(Promise.all([c.rest(300), recruiter.rest(300)]))
    await step(recruiter.nod())
    await step(stamp.animate([{ opacity: 0, transform: 'scale(1.6)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 320, easing: 'cubic-bezier(.2,1.4,.4,1)', fill: 'forwards' }).finished)
    sparkles(fx, 960, 640, 18)
    await step(c.cheer())
    await step(wait(700))
    anim(stamp, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 })
    await step(c.go(-260, 320, true))
    await step(wait(500))
  }, reset)
}

const BAYS = { passenger: bayCheckin, security: baySecurity, ramp: bayRamp, cabin: bayCabin, flightdeck: bayFlight, career: bayCareer }

// =====================================================================
// Architecture du hangar
// =====================================================================

function backLayer(bays) {
  const W = (bays.length - 1) * BAY_W * PAR.back + 2000
  let s = `<rect x="-200" y="0" width="${W}" height="340" fill="url(#hg-roof)"/>`
  for (const [y, hh] of [[38, 6], [96, 5], [146, 4], [190, 4], [228, 3], [262, 3], [292, 2]]) s += `<rect x="-200" y="${y}" width="${W}" height="${hh}" fill="#2B3240"/>`
  for (let x = -100; x < W; x += 300) s += `<rect x="${x}" y="58" width="190" height="24" fill="#9FB4CC" opacity=".28"/><rect x="${x + 20}" y="160" width="140" height="14" fill="#9FB4CC" opacity=".16"/>`
  s += `<rect x="-200" y="330" width="${W}" height="280" fill="#3A4252"/>`
  for (let x = -200; x < W; x += 34) s += `<rect x="${x}" y="330" width="3" height="280" fill="#323948"/>`
  bays.forEach((b, i) => {
    const cx = i * BAY_W * PAR.back + 800
    const x0 = cx - 400
    let lights = ''
    for (let j = 0; j < 20; j++) lights += `<circle cx="${x0 + 20 + j * 40}" cy="578" r="3" fill="${j % 3 ? '#3D8BFF' : '#3DDC84'}" class="hg-twinkle" style="animation-delay:${(-j * 0.37).toFixed(2)}s"/>`
    s += `
    <clipPath id="hg-door${i}"><rect x="${x0}" y="370" width="800" height="240"/></clipPath>
    <g>
      <g clip-path="url(#hg-door${i})">
      <rect x="${x0}" y="370" width="800" height="240" fill="url(#hg-sky)"/>
      <circle cx="${cx + 210}" cy="${470 + (i % 3) * 18}" r="26" fill="#FFD9A0" opacity=".9"/>
      <path d="M${x0},540 L${x0 + 120},528 L${x0 + 260},534 L${x0 + 300},520 L${x0 + 470},522 L${x0 + 520},510 L${x0 + 640},514 L${x0 + 800},526 L${x0 + 800},560 L${x0},560 Z" fill="#4A5468" opacity=".8"/>
      <rect x="${x0 + 560 - (i % 2) * 380}" y="490" width="10" height="52" fill="#4A5468"/><rect x="${x0 + 548 - (i % 2) * 380}" y="480" width="34" height="14" rx="3" fill="#5A6478"/>
      <rect x="${x0}" y="556" width="800" height="54" fill="#5C6470"/><rect x="${x0}" y="588" width="800" height="3" fill="#FFC72C" opacity=".7"/>
      ${lights}
      <g class="drift mid" style="animation-duration:${38 + i * 6}s"><g transform="translate(${x0 + 900} ${430 + (i % 2) * 30}) scale(.32)" opacity=".7"><path d="M-150,-24 L130,-24 C165,-24 186,-12 193,2 C186,14 165,24 130,24 L-120,24 C-150,24 -176,8 -197,-14 L-160,-112 L-130,-112 L-100,-24 Z M-15,10 L-100,36 L-84,39 L32,14 Z" fill="#2B3240"/></g></g>
      </g>
      <rect x="${x0 - 90}" y="370" width="90" height="240" fill="#4A5365"/><rect x="${x0 + 800}" y="370" width="90" height="240" fill="#4A5365"/>
      ${[0, 30, 60].map((d) => `<rect x="${x0 - 90 + d}" y="370" width="2" height="240" fill="#3A4252"/><rect x="${x0 + 800 + d}" y="370" width="2" height="240" fill="#3A4252"/>`).join('')}
      <rect x="${x0 - 90}" y="340" width="980" height="32" fill="url(#hg-hz)"/>
      <rect x="${cx - 190}" y="343" width="380" height="26" fill="#111216"/>
      <text x="${cx}" y="362" text-anchor="middle" font-family="'B612 Mono', monospace" font-weight="700" font-size="16" fill="#F4F4F1" letter-spacing="3">HANGAR SKYLAB · BAY ${b.code}</text>
    </g>`
  })
  return s
}

function midLayer(bays) {
  const n = bays.length
  const W = n * BAY_W
  let web = ''
  for (let x = -120; x < W + 120; x += 80) web += `L${x + 40},318 L${x + 80},258 `
  let s = `
  <rect x="-200" y="600" width="${W + 400}" height="300" fill="url(#hg-floor)"/>
  ${[612, 630, 656, 692, 742, 810, 896].map((y, i) => `<rect x="-200" y="${y}" width="${W + 400}" height="${1 + i * 0.4}" fill="#252A33" opacity=".7"/>`).join('')}
  <path d="M-120,258 ${web}" fill="none" stroke="#56607A" stroke-width="5"/>
  <rect x="-200" y="248" width="${W + 400}" height="12" fill="#4A5468"/><rect x="-200" y="316" width="${W + 400}" height="9" fill="#4A5468"/>`
  bays.forEach((b, i) => {
    const cx = i * BAY_W + 800
    let lines = ''
    for (let d = -800; d <= 800; d += 160) lines += `<line x1="${cx + d * 0.35}" y1="600" x2="${cx + d}" y2="900" stroke="#252A33" stroke-width="2" opacity=".7"/>`
    s += `${lines}
    <line x1="${cx - 196}" y1="600" x2="${cx - 560}" y2="900" stroke="#FFC72C" stroke-width="7" opacity=".55"/>
    <line x1="${cx + 196}" y1="600" x2="${cx + 560}" y2="900" stroke="#FFC72C" stroke-width="7" opacity=".55"/>
    <g transform="translate(${cx} 886) scale(1.5 .42)"><text text-anchor="middle" font-family="Archivo, Arial" font-weight="900" font-size="150" fill="#FFC72C" opacity=".16" letter-spacing="10">${b.code}</text></g>`
  })
  for (let i = 0; i <= n; i++) {
    const x = i * BAY_W
    s += `<g><rect x="${x - 28}" y="250" width="56" height="650" fill="#2A303B"/><rect x="${x - 28}" y="250" width="8" height="650" fill="#3A4252"/><rect x="${x + 20}" y="250" width="8" height="650" fill="#3A4252"/><rect x="${x - 28}" y="760" width="56" height="110" fill="url(#hg-hz)"/></g>`
  }
  return s
}

function lampsAndSigns(b, i) {
  const cx = i * BAY_W + 800
  const lamps = [-460, 0, 460].map((d) => cx + d)
  const done = Array.from({ length: b.total }, (_, j) => `<rect x="${16 + j * 22}" y="70" width="16" height="8" rx="1" fill="${j < b.done ? '#FFC72C' : '#3A4252'}"/>`).join('')
  const pool = lamps.map((x) => `<ellipse cx="${x}" cy="${x === cx ? 760 : 700}" rx="${x === cx ? 420 : 240}" ry="${x === cx ? 90 : 50}" fill="url(#hg-pool)"/>`).join('')
  const cones = lamps.map((x) => `<polygon points="${x - 34},346 ${x + 34},346 ${x + 300},900 ${x - 300},900" fill="url(#hg-cone)"/>`).join('')
  const hw = lamps.map((x) => `<line x1="${x}" y1="320" x2="${x}" y2="334" stroke="#2A303B" stroke-width="3"/><path d="M${x - 40},346 L${x - 22},332 L${x + 22},332 L${x + 40},346 Z" fill="#2A303B"/><rect class="hg-bulb" x="${x - 36}" y="344" width="72" height="5" rx="2" fill="#FFF4D8"/>`).join('')
  const sign = `<g transform="translate(${i * BAY_W + 1210} 346)">
    <line x1="30" y1="-26" x2="30" y2="0" stroke="#2A303B" stroke-width="3"/><line x1="290" y1="-26" x2="290" y2="0" stroke="#2A303B" stroke-width="3"/>
    <rect width="320" height="92" rx="4" fill="#111216"/><rect width="76" height="92" rx="4" fill="#FFC72C"/>
    <text x="38" y="58" text-anchor="middle" font-family="Archivo, Arial" font-weight="900" font-size="34" fill="#111216">${b.code}</text>
    <text x="92" y="34" font-family="Archivo, Arial" font-weight="800" font-size="22" fill="#F4F4F1"${b.name.length > 15 ? ' textLength="212" lengthAdjust="spacingAndGlyphs"' : ''}>${b.name.toUpperCase()}</text>
    <text x="92" y="56" font-family="'B612 Mono', monospace" font-size="13" fill="#8F96B3">${b.sub}</text>
    <g transform="translate(76 0)">${done}</g>
  </g>`
  return { under: pool, hw: hw + sign, over: cones }
}

function frontLayer(bays) {
  let s = ''
  bays.forEach((b, i) => {
    const x = i * BAY_W * PAR.front
    s += `
    <g transform="translate(${x + 40} 0)">
      <line x1="0" y1="-10" x2="0" y2="290" stroke="#1E232C" stroke-width="7" stroke-dasharray="10 5"/>
      <rect x="-26" y="286" width="52" height="40" rx="4" fill="#FFC72C"/><rect x="-26" y="300" width="52" height="6" fill="#16181E"/>
      <path d="M0,326 L0,350 C0,372 28,372 26,352" fill="none" stroke="#1E232C" stroke-width="8"/>
    </g>
    <g transform="translate(${x + 1500} 790)">
      <rect x="0" y="0" width="190" height="120" rx="6" fill="#B3121B"/>
      ${[16, 42, 68].map((y) => `<rect x="10" y="${y}" width="170" height="20" rx="2" fill="#D7141F"/><rect x="80" y="${y + 8}" width="30" height="4" fill="#E6E9EE"/>`).join('')}
      <rect x="-6" y="-10" width="202" height="12" rx="3" fill="#16181E"/>
    </g>`
  })
  return s
}

/**
 * Construit le hangar dans le <svg>. bays : [{ id, code, name, sub, done, total }].
 * Renvoie { goTo(index, instant), destroy() }.
 */
export function buildHangar(svg, bays) {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  svg.innerHTML = `
  <defs>
    <linearGradient id="hg-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#11151D"/><stop offset="1" stop-color="#242B38"/></linearGradient>
    <linearGradient id="hg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3D5A8A"/><stop offset=".55" stop-color="#C98A6A"/><stop offset="1" stop-color="#F2C38E"/></linearGradient>
    <linearGradient id="hg-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A616E"/><stop offset=".4" stop-color="#454B57"/><stop offset="1" stop-color="#30353F"/></linearGradient>
    <linearGradient id="hg-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1C9" stop-opacity=".28"/><stop offset="1" stop-color="#FFF1C9" stop-opacity="0"/></linearGradient>
    <radialGradient id="hg-pool"><stop offset="0" stop-color="#FFF1C9" stop-opacity=".22"/><stop offset="1" stop-color="#FFF1C9" stop-opacity="0"/></radialGradient>
    <radialGradient id="hg-vig" cx=".5" cy=".55" r=".75"><stop offset=".55" stop-color="#05070D" stop-opacity="0"/><stop offset="1" stop-color="#05070D" stop-opacity=".55"/></radialGradient>
    <pattern id="hg-hz" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="28" fill="#FFC72C"/><rect x="14" width="14" height="28" fill="#16181E"/></pattern>
  </defs>
  <g class="hg-back"></g>
  <g class="hg-mid"></g>
  <g class="hg-front"></g>
  <rect width="1600" height="900" fill="url(#hg-vig)" pointer-events="none"/>
  <g class="hg-dust">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 613) % 1600}" cy="${380 + ((i * 271) % 480)}" r="${1.4 + (i % 3)}" fill="#FFF4D8" opacity=".35" style="animation-duration:${9 + (i % 7) * 2}s;animation-delay:${-i * 1.3}s"/>`).join('')}</g>`

  const back = svg.querySelector('.hg-back')
  const mid = svg.querySelector('.hg-mid')
  const front = svg.querySelector('.hg-front')
  back.innerHTML = backLayer(bays)
  front.innerHTML = frontLayer(bays)
  mid.innerHTML = midLayer(bays)

  const parts = bays.map((b, i) => lampsAndSigns(b, i))
  const under = bays.map((b, i) => {
    const e = h('g', { class: 'hg-light' }, mid)
    e.innerHTML = parts[i].under
    return e
  })
  bays.forEach((b, i) => {
    h('g', {}, mid).innerHTML = parts[i].hw
  })
  const stations = bays.map((b, i) => {
    const g = h('g', { transform: `translate(${i * BAY_W} 0)` }, mid)
    const build = BAYS[b.id]
    return build ? build(g) : { start() {}, stop() {} }
  })
  const over = bays.map((b, i) => {
    const e = h('g', { class: 'hg-light' }, mid)
    e.innerHTML = `${parts[i].over}<rect class="hg-dim" x="${i * BAY_W - 30}" y="0" width="${BAY_W + 60}" height="900" fill="#05070D"/>`
    return e
  })

  let cur = -1
  let timer = 0
  function goTo(i, instant = false) {
    if (i === cur) return
    const prev = cur
    cur = i
    clearTimeout(timer)
    if (prev >= 0) stations[prev].stop()
    const x = i * BAY_W
    const tr = instant || reduce ? 'none' : PAN
    for (const [layer, k] of [[back, PAR.back], [mid, PAR.mid], [front, PAR.front]]) {
      layer.style.transition = tr
      layer.style.transform = `translateX(${-x * k}px)`
    }
    ;[...under, ...over].forEach((e) => e.classList.remove('on'))
    timer = setTimeout(
      () => {
        under[i].classList.add('on')
        over[i].classList.add('on')
        if (!reduce) stations[i].start()
      },
      instant || reduce ? 0 : 1100,
    )
  }

  return {
    goTo,
    destroy() {
      clearTimeout(timer)
      stations.forEach((s) => s.stop())
      svg.getAnimations?.({ subtree: true }).forEach((a) => a.cancel())
      svg.innerHTML = ''
    },
  }
}
