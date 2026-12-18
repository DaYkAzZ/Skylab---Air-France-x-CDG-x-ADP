import { burst, h, rand, sparkles, toLayer, wait } from './fx.js'
import { planeDefs, planeSvg } from './flight.js'
import { place, SKIN } from './people.js'

// Comptoir d'enregistrement (scène « terminal »), vue frontale en 2.5D.
// Plans : baie vitrée et piste, voyageurs qui passent, file d'attente, agent, comptoir, tapis, passager.

const PASSPORT = '<rect x="-7" y="-10" width="15" height="20" rx="2" fill="#051039"/><rect x="-3" y="-4" width="7" height="7" rx="3.5" fill="none" stroke="#C9A24A" stroke-width="1.2"/>'
const BPASS = '<rect x="-14" y="-9" width="28" height="18" rx="2" fill="#FFFFFF" stroke="#C9CCD3"/><rect x="-14" y="-9" width="28" height="3" fill="#D7141F"/>'
const TROLLEY = '<rect x="-2" y="-4" width="4" height="40" fill="#2A2E36"/><rect x="-22" y="34" width="40" height="56" rx="6" fill="#28297D"/><circle cx="-14" cy="92" r="4" fill="#16181E"/><circle cx="10" cy="92" r="4" fill="#16181E"/>'

export function suitcaseSvg(color = '#C8111C', lidColor = '#E0353D') {
  return `
  <g class="bag">
    <path d="M-18,-92 L-18,-108 L18,-108 L18,-92" fill="none" stroke="#16181E" stroke-width="6" stroke-linejoin="round"/>
    <rect x="-50" y="-92" width="100" height="92" rx="10" fill="${color}"/>
    <g class="lid"><rect x="-50" y="-92" width="100" height="40" rx="10" fill="${lidColor}"/><rect x="-50" y="-60" width="100" height="8" fill="${lidColor}"/></g>
    <rect x="-30" y="-88" width="4" height="84" fill="rgba(0,0,0,.18)"/><rect x="26" y="-88" width="4" height="84" fill="rgba(0,0,0,.18)"/>
    <g class="tag" opacity="0">
      <path d="M8,-104 L14,-80" stroke="#16181E" stroke-width="1.5"/>
      <rect x="6" y="-82" width="22" height="34" rx="2" fill="#F4F4F1"/>
      <rect x="6" y="-82" width="22" height="7" fill="#051039"/>
      <rect x="9" y="-70" width="16" height="2" fill="#16181E"/><rect x="9" y="-66" width="12" height="2" fill="#16181E"/><rect x="9" y="-62" width="16" height="6" fill="#16181E"/>
    </g>
  </g>`
}

export const CLOTHES = (g, s, col) =>
  h('path', { d: `M${-s / 2},${-s / 3} L${-s / 6},${-s / 2} L${s / 6},${-s / 2} L${s / 2},${-s / 3} L${s / 3},${-s / 8} L${s / 4},${-s / 8} L${s / 4},${s / 2} L${-s / 4},${s / 2} L${-s / 4},${-s / 8} L${-s / 3},${-s / 8} Z`, fill: col }, g)

// Voyageurs qui traversent le hall en arrière-plan (boucle infinie).
export function ambientWalkers(layer, y, list) {
  return list.map(({ s, dir, dur, delay, ...opts }) => {
    const c = place(layer, 0, y, s, { flip: dir < 0, ...opts })
    c.walk(true, 0.8)
    const [a, b] = dir > 0 ? [-200, 1800] : [1800, -200]
    c.mover.animate([{ transform: `translateX(${a / s}px)` }, { transform: `translateX(${b / s}px)` }], { duration: dur, iterations: Infinity, delay: -delay })
    return c
  })
}

export function buildCheckin(svg, ui) {
  const mullions = Array.from({ length: 11 }, (_, i) => `<rect x="${i * 160 - 5}" y="104" width="10" height="342" fill="#F7F8FA"/>`).join('')
  const floorLines = Array.from({ length: 17 }, (_, i) => {
    const x = -800 + i * 200
    return `<line x1="${800 + (x - 800) * 0.55}" y1="640" x2="${x}" y2="900" stroke="#C6CBD2" stroke-width="2"/>`
  }).join('')
  const lights = Array.from({ length: 8 }, (_, i) => `<rect x="${60 + i * 200}" y="22" width="120" height="8" rx="4" fill="#FFFFFF" opacity=".9"/>`).join('')
  const curtain = Array.from({ length: 8 }, (_, i) => `<rect class="flap-strip" x="${1508 + i * 12}" y="566" width="10" height="148" fill="#2E323B"/>`).join('')

  svg.innerHTML = `
  <defs>
    <linearGradient id="winsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E8DB8"/><stop offset="1" stop-color="#D9E1E8"/></linearGradient>
    <linearGradient id="belt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A3F4A"/><stop offset="1" stop-color="#2A2E36"/></linearGradient>
    ${planeDefs('w')}
  </defs>
  <rect width="1600" height="640" fill="#E3E7EC"/>
  <rect width="1600" height="64" fill="#D3D8DF"/>${lights}
  <rect x="0" y="104" width="1600" height="342" fill="url(#winsky)"/>
  <rect x="0" y="372" width="1600" height="74" fill="#9AA58E"/>
  <rect x="0" y="392" width="1600" height="26" fill="#8E949D"/>
  <g transform="translate(470 380) scale(.42)"><g class="wplane">${planeSvg('w', 'partner')}</g></g>
  ${mullions}
  <rect x="0" y="262" width="1600" height="7" fill="#F7F8FA"/>
  <rect x="0" y="446" width="1600" height="12" fill="#C9CED6"/>
  <g transform="translate(760 78)">
    <rect width="380" height="50" fill="#FFC72C"/>
    <rect x="8" y="8" width="34" height="34" fill="#16181E"/><text x="25" y="34" text-anchor="middle" font-family="Archivo, Arial" font-weight="900" font-size="22" fill="#FFC72C">K</text>
    <text x="56" y="32" font-family="Hind, Arial" font-weight="700" font-size="19" fill="#16181E" letter-spacing="1">ENREGISTREMENT · CHECK-IN</text>
  </g>
  <g transform="translate(1180 150)">
    <rect width="380" height="196" rx="4" fill="#1A1C22"/>
    <text x="18" y="34" font-family="Archivo, Arial" font-weight="900" font-size="20" fill="#FFC72C">DÉPARTS</text>
    <text x="128" y="34" font-family="Hind, Arial" font-size="17" fill="#C3C8DA">DEPARTURES</text>
    <g font-family="'B612 Mono', monospace" font-weight="700" font-size="17">
      <text x="18" y="78" fill="#FFC72C">SKY101</text><text x="110" y="78" fill="#F2F3F7">JFK</text><text x="168" y="78" fill="#F2F3F7">K42</text><text class="st0" x="226" y="78" fill="#3DDC84">CHECK-IN</text>
      <text x="18" y="118" fill="#FFC72C">SKY204</text><text x="110" y="118" fill="#F2F3F7">LHR</text><text x="168" y="118" fill="#F2F3F7">L12</text><text x="226" y="118" fill="#F2F3F7">ON TIME</text>
      <text x="18" y="158" fill="#FFC72C">SKY317</text><text x="110" y="158" fill="#F2F3F7">NRT</text><text x="168" y="158" fill="#F2F3F7">M05</text><text x="226" y="158" fill="#F2F3F7">ON TIME</text>
    </g>
  </g>
  <rect y="640" width="1600" height="260" fill="#D5D9DF"/>${floorLines}
  <g class="L-walk"></g>
  <g class="L-queue">
    <rect x="120" y="640" width="430" height="5" fill="#051039" opacity=".55"/>
    <rect x="118" y="622" width="5" height="62" fill="#8A909B"/><rect x="334" y="622" width="5" height="62" fill="#8A909B"/><rect x="548" y="622" width="5" height="62" fill="#8A909B"/>
  </g>
  <g class="L-agent"></g>
  <g>
    <polygon points="840,590 1290,590 1312,614 818,614" fill="#F4F4F1"/>
    <rect x="818" y="614" width="494" height="176" fill="#051039"/>
    <rect x="818" y="614" width="494" height="4" fill="#D7141F"/>
    <text x="846" y="660" font-family="Hind, Arial" font-weight="700" font-size="15" letter-spacing="2" fill="#C3C8DA">SKYLAB · CHECK-IN</text>
    <g transform="translate(1160 540)"><rect width="96" height="54" rx="4" fill="#2A2F3A"/><rect class="screen" x="5" y="5" width="86" height="40" rx="2" fill="#3B4252"/><rect x="40" y="52" width="16" height="6" fill="#2A2F3A"/></g>
    <g transform="translate(920 600)"><g class="bpass" opacity="0">
      <rect x="-34" y="-60" width="68" height="44" rx="3" fill="#FFFFFF" stroke="#C9CCD3"/>
      <rect x="-34" y="-60" width="68" height="5" fill="#D7141F"/>
      <rect x="-26" y="-48" width="30" height="4" fill="#051039"/><rect x="-26" y="-40" width="20" height="3" fill="#8A909B"/>
      <rect x="10" y="-48" width="16" height="24" fill="#16181E" opacity=".8"/>
    </g></g>
    <rect x="890" y="594" width="60" height="8" rx="2" fill="#2A2F3A"/>
    <circle cx="858" cy="584" r="10" fill="#5C1A1A"/><circle class="beacon" cx="858" cy="584" r="10" fill="#FF2A2A" opacity="0"/>
  </g>
  <polygon points="1320,700 1600,700 1600,716 1308,716" fill="url(#belt)"/>
  <line class="rollers" x1="1312" y1="708" x2="1600" y2="708" stroke="#5A606B" stroke-width="10" stroke-dasharray="6 16"/>
  <rect x="1308" y="716" width="292" height="70" fill="#22252C"/>
  <g transform="translate(1390 702)"><g class="bag-act">${suitcaseSvg()}</g></g>
  <rect x="1500" y="556" width="100" height="12" fill="#1A1C22"/>${curtain}
  <g class="fx"></g>
  <g class="L-pax"></g>`

  const q = (s) => svg.querySelector(s)
  const fx = q('.fx')
  q('.gear').setAttribute('opacity', 1)
  ;['.bag', '.lid'].forEach((s) => Object.assign(q(s).style, { transformBox: 'fill-box', transformOrigin: '50% 100%' }))
  const rollers = q('.rollers')
  rollers.style.animation = 'roll .5s linear infinite paused'

  ambientWalkers(q('.L-walk'), 668, [
    { s: 0.5, dir: 1, dur: 17000, delay: 3000, role: 'pilot', skin: SKIN.light, hair: 'grey', itemB: TROLLEY },
    { s: 0.5, dir: 1, dur: 17000, delay: 2300, role: 'crew', skin: SKIN.brown, hairStyle: 'bun', itemB: TROLLEY },
    { s: 0.52, dir: -1, dur: 21000, delay: 9000, top: '#B07B4E', skin: SKIN.light, hair: 'blond', hairStyle: 'long' },
  ])
  const queueLayer = q('.L-queue')
  const queue = [
    place(queueLayer, 210, 690, 0.66, { top: '#7E8C9E', pants: '#5B6475', skin: SKIN.light, hair: 'brown' }),
    place(queueLayer, 320, 694, 0.68, { top: '#B07B4E', pants: '#4E5566', skin: SKIN.deep, hairStyle: 'curly' }),
    place(queueLayer, 440, 698, 0.72, { top: '#5D6B85', pants: '#3E4556', skin: SKIN.tan, hair: 'black', hairStyle: 'long' }),
  ]
  const agent = place(q('.L-agent'), 1062, 770, 1.22, { role: 'agent', skin: SKIN.brown, hairStyle: 'bun', flip: true, mood: 'happy' })
  const pax = place(q('.L-pax'), 720, 846, 1.1, { role: 'passenger', skin: SKIN.tan, hairStyle: 'short', itemF: `<g class="pp">${PASSPORT}</g>` })
  const ppItem = pax.el.querySelector('.pp')
  const agentItem = agent.el.querySelector('.j-item-f')

  // Petite vie : la file regarde son téléphone, l'agent tape sur son écran.
  const life = setInterval(() => {
    if (!agent.el.isConnected) return clearInterval(life)
    const c = queue[Math.floor(Math.random() * queue.length)]
    c.pose({ armF: [-60, -95], head: 14 }, 500).then(() => wait(1600)).then(() => c.rest(500))
  }, 4200)

  async function newBag() {
    const bag = q('.bag-act')
    bag.getAnimations().forEach((a) => a.cancel())
    q('.lid').getAnimations().forEach((a) => a.cancel())
    q('.bag').getAnimations().forEach((a) => a.cancel())
    q('.tag').setAttribute('opacity', 0)
    await bag.animate(
      [{ transform: 'translateY(-420px)' }, { transform: 'translateY(0px)', offset: 0.7 }, { transform: 'translateY(-18px)', offset: 0.85 }, { transform: 'translateY(0px)' }],
      { duration: 700, easing: 'ease-in' },
    ).finished
  }

  function flyItem(markup, from, to, dur = 600) {
    const g = h('g', { transform: `translate(${from.x} ${from.y})` }, fx)
    const inner = h('g', {}, g)
    inner.innerHTML = markup
    return inner
      .animate(
        [
          { transform: 'translate(0px,0px) rotate(0deg)' },
          { transform: `translate(${(to.x - from.x) / 2}px,${(to.y - from.y) / 2 - 70}px) rotate(-25deg)` },
          { transform: `translate(${to.x - from.x}px,${to.y - from.y}px) rotate(0deg)` },
        ],
        { duration: dur, easing: 'ease-in-out', fill: 'forwards' },
      )
      .finished.then(() => g.remove())
  }

  return {
    async correct() {
      agent.mood('happy')
      await Promise.all([pax.pose({ armF: [-78, -12], head: -4 }, 420), agent.pose({ armF: [-62, -30] }, 420)])
      const from = toLayer(ppItem, fx)
      const to = toLayer(agentItem, fx)
      ppItem.setAttribute('opacity', 0)
      await flyItem(PASSPORT, from, to, 550)
      pax.pose({ armF: [0, 0], head: 0 }, 350)
      await agent.pose({ armF: [-20, -60], head: 10 }, 350) // regarde l'écran
      q('.screen').animate([{ fill: '#3B4252' }, { fill: '#138A4B' }, { fill: '#3B4252' }], { duration: 900 })
      await agent.nod()
      // Impression de la carte d'embarquement, remise au passager.
      await q('.bpass').animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'translateY(0px)', opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished
      q('.tag').animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'translateY(0px)' }], { duration: 300, fill: 'forwards' })
      await Promise.all([agent.pose({ armF: [-70, -20], head: 0 }, 350), pax.pose({ armF: [-70, -20] }, 350)])
      q('.bpass').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' })
      await flyItem(BPASS, toLayer(agentItem, fx), toLayer(pax.el.querySelector('.j-item-f'), fx), 450)
      pax.mood('happy')
      sparkles(fx, 760, 520, 16)
      ui.toast('Bagage enregistré · +10 XP')
      pax.pose({ armF: [-150, -15] }, 300).then(() => wait(400)).then(() => pax.rest())
      agent.rest()
      rollers.style.animationPlayState = 'running'
      await q('.bag-act').animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(260px)' }], { duration: 1300, easing: 'ease-in', fill: 'forwards' }).finished
      rollers.style.animationPlayState = 'paused'
      ppItem.setAttribute('opacity', 1)
      pax.mood('neutral')
      await newBag()
    },

    async wrong() {
      ui.vignette()
      agent.mood('oh')
      q('.beacon').animate([0, 1, 0, 1, 0, 1, 0].map((o) => ({ opacity: o })), { duration: 1600 })
      q('.screen').animate([{ fill: '#3B4252' }, { fill: '#D7141F' }, { fill: '#3B4252' }, { fill: '#D7141F' }, { fill: '#3B4252' }], { duration: 1200 })
      const bag = q('.bag')
      await bag.animate(
        [{ transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-14px) rotate(-6deg)' }, { transform: 'translateY(0) rotate(4deg)' }, { transform: 'translateY(-26px) rotate(-3deg)' }],
        { duration: 450, fill: 'forwards' },
      ).finished
      ui.shake()
      q('.lid').animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(-70px,-150px) rotate(-65deg)' }, { transform: 'translate(-110px,-40px) rotate(-120deg)' }], {
        duration: 900,
        easing: 'cubic-bezier(.2,.7,.4,1)',
        fill: 'forwards',
      })
      const top = toLayer(bag, fx, 0, -80)
      burst(fx, top.x, top.y, { n: 16, colors: ['#1F8A84', '#FFC72C', '#F4F4F1', '#5D6B85', '#E74011', '#28297D'], speed: [380, 640], angle: [-150, -40], gravity: 1100, dur: 1500, size: [22, 36], spin: 540, shape: CLOTHES })
      agent.panic()
      pax.panic()
      queue.forEach((c, i) => setTimeout(() => (c.mood('oh'), c.pose({ head: -12 }, 200)), 150 + i * 120))
      ui.toast('Valise éventrée !')
      await wait(900)
      agent.mood('sad')
      await agent.shake()
      await wait(500)
      ;[agent, pax, ...queue].forEach((c) => (c.rest(400), c.mood('neutral')))
      agent.mood('happy')
      await newBag()
    },

    async finish() {
      const st = q('.st0')
      for (let i = 0; i < 6; i++) {
        st.setAttribute('opacity', i % 2 ? 1 : 0.2)
        await wait(70)
      }
      st.textContent = 'BOARDING'
      st.setAttribute('opacity', 1)
      ui.banner('Embarquement porte K42')
      pax.mood('happy')
      agent.wave(4)
      await pax.wave(2)
      pax.walk(true)
      pax.mover.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(1100px)' }], { duration: 3600, easing: 'ease-in', fill: 'forwards' })
      await q('.wplane').animate(
        [
          { transform: 'translate(0px,0px) rotate(0deg)' },
          { transform: 'translate(900px,0px) rotate(0deg)', offset: 0.45 },
          { transform: 'translate(1500px,-60px) rotate(-9deg)', offset: 0.7 },
          { transform: 'translate(2600px,-520px) rotate(-14deg)' },
        ],
        { duration: 4200, easing: 'ease-in', fill: 'forwards' },
      ).finished
    },
  }
}
