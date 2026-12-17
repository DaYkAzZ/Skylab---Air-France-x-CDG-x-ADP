import { burst, h, rand, sparkles, toLayer, wait } from './fx.js'
import { planeDefs, planeSvg } from './flight.js'

// Comptoir d'enregistrement, vue frontale en 2.5D : plans superposés
// (baie vitrée et piste au fond, file d'attente, comptoir, tapis bagages au premier plan).

const SKIN = ['#C68E6A', '#8D5A3B', '#F0C9A8', '#A8714F']

function person({ x, y, s = 1, jacket, pants = '#2B3245', skin = SKIN[0], hair = '#1D1A19', cls = '', arm = '', extra = '', dim = 0 }) {
  const op = dim ? ` opacity="${1 - dim}"` : ''
  return `
  <g transform="translate(${x} ${y}) scale(${s})"${op}><g class="${cls}"><g class="${cls ? cls + '-bob' : ''}">
    <rect x="-17" y="-112" width="15" height="112" rx="5" fill="${pants}"/>
    <rect x="2" y="-112" width="15" height="112" rx="5" fill="${pants}"/>
    <rect x="-20" y="-6" width="20" height="8" rx="3" fill="#16181E"/><rect x="2" y="-6" width="23" height="8" rx="3" fill="#16181E"/>
    <rect x="-26" y="-212" width="52" height="110" rx="14" fill="${jacket}"/>
    <rect x="-6" y="-228" width="12" height="18" fill="${skin}"/>
    <g class="${cls ? cls + '-head' : ''}">
      <circle cx="2" cy="-244" r="21" fill="${skin}"/>
      <path d="M-19,-248 C-18,-271 19,-272 23,-250 C13,-259 -4,-260 -19,-248 Z" fill="${hair}"/>
      <circle cx="15" cy="-246" r="2.2" fill="#16181E"/>
    </g>
    <g class="${arm}"><rect x="8" y="-206" width="13" height="82" rx="6.5" fill="${jacket}" style="filter:brightness(.85)"/><circle cx="14.5" cy="-122" r="7" fill="${skin}"/>${extra}</g>
  </g></g></g>`
}

// Agent d'escale derrière le comptoir (on ne voit que le buste).
function agent(x, y) {
  return `
  <g transform="translate(${x} ${y})"><g class="agent">
    <g class="agent-arm-l"><rect x="-44" y="-118" width="14" height="70" rx="7" fill="#0B1A52"/><circle cx="-37" cy="-48" r="7" fill="#8D5A3B"/></g>
    <g class="agent-arm-r"><rect x="30" y="-118" width="14" height="70" rx="7" fill="#0B1A52"/><circle cx="37" cy="-48" r="7" fill="#8D5A3B"/></g>
    <rect x="-34" y="-128" width="68" height="128" rx="16" fill="#051039"/>
    <path d="M-12,-128 L12,-128 L0,-104 Z" fill="#F4F4F1"/>
    <path d="M-14,-126 L14,-126 L4,-110 L-4,-110 Z" fill="#D7141F"/>
    <rect x="-6" y="-146" width="12" height="20" fill="#8D5A3B"/>
    <g class="agent-head">
      <circle cx="0" cy="-164" r="22" fill="#8D5A3B"/>
      <path d="M-22,-166 C-22,-192 22,-192 22,-166 C14,-178 -14,-178 -22,-166 Z" fill="#1D1A19"/>
      <circle cx="0" cy="-192" r="10" fill="#1D1A19"/>
      <circle cx="-7" cy="-164" r="2" fill="#16181E"/><circle cx="7" cy="-164" r="2" fill="#16181E"/>
    </g>
  </g></g>`
}

function suitcase() {
  return `
  <g class="bag">
    <path d="M-18,-92 L-18,-108 L18,-108 L18,-92" fill="none" stroke="#16181E" stroke-width="6" stroke-linejoin="round"/>
    <rect x="-50" y="-92" width="100" height="92" rx="10" fill="#C8111C"/>
    <g class="lid"><rect x="-50" y="-92" width="100" height="40" rx="10" fill="#E0353D"/><rect x="-50" y="-60" width="100" height="8" fill="#E0353D"/></g>
    <rect x="-30" y="-88" width="4" height="84" fill="#A50E17"/><rect x="26" y="-88" width="4" height="84" fill="#A50E17"/>
    <g class="tag" opacity="0">
      <path d="M8,-104 L14,-80" stroke="#16181E" stroke-width="1.5"/>
      <rect x="6" y="-82" width="22" height="34" rx="2" fill="#F4F4F1"/>
      <rect x="6" y="-82" width="22" height="7" fill="#051039"/>
      <rect x="9" y="-70" width="16" height="2" fill="#16181E"/><rect x="9" y="-66" width="12" height="2" fill="#16181E"/><rect x="9" y="-62" width="16" height="6" fill="#16181E"/>
    </g>
  </g>`
}

export function buildCheckin(svg, ui) {
  const mullions = Array.from({ length: 11 }, (_, i) => `<rect x="${i * 160 - 5}" y="104" width="10" height="342" fill="#F7F8FA"/>`).join('')
  const floorLines = Array.from({ length: 17 }, (_, i) => {
    const x = -800 + i * 200
    return `<line x1="${800 + (x - 800) * 0.55}" y1="640" x2="${x}" y2="900" stroke="#C6CBD2" stroke-width="2"/>`
  }).join('')
  const lights = Array.from({ length: 8 }, (_, i) => `<rect x="${60 + i * 200}" y="22" width="120" height="8" rx="4" fill="#FFFFFF" opacity=".9"/>`).join('')
  const curtain = Array.from({ length: 8 }, (_, i) => `<rect x="${1508 + i * 12}" y="566" width="10" height="148" fill="#2E323B"/>`).join('')

  svg.innerHTML = `
  <defs>
    <linearGradient id="winsky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#6E8DB8"/><stop offset="1" stop-color="#D9E1E8"/>
    </linearGradient>
    <linearGradient id="belt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3A3F4A"/><stop offset="1" stop-color="#2A2E36"/></linearGradient>
    ${planeDefs('w')}
  </defs>

  <!-- Fond : mur, baie vitrée, piste -->
  <rect width="1600" height="640" fill="#E3E7EC"/>
  <rect width="1600" height="64" fill="#D3D8DF"/>${lights}
  <rect x="0" y="104" width="1600" height="342" fill="url(#winsky)"/>
  <rect x="0" y="372" width="1600" height="74" fill="#9AA58E"/>
  <rect x="0" y="392" width="1600" height="26" fill="#8E949D"/>
  <g transform="translate(470 380) scale(.42)"><g class="wplane">${planeSvg('w')}</g></g>
  ${mullions}
  <rect x="0" y="262" width="1600" height="7" fill="#F7F8FA"/>
  <rect x="0" y="446" width="1600" height="12" fill="#C9CED6"/>

  <!-- Signalétique et tableau des départs -->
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

  <!-- Sol en perspective -->
  <rect y="640" width="1600" height="260" fill="#D5D9DF"/>${floorLines}

  <!-- File d'attente (plus petite et plus pâle = plus loin) -->
  <g>
    <rect x="120" y="610" width="430" height="6" fill="#051039" opacity=".55"/>
    <rect x="118" y="590" width="6" height="70" fill="#8A909B"/><rect x="334" y="590" width="6" height="70" fill="#8A909B"/><rect x="548" y="590" width="6" height="70" fill="#8A909B"/>
    ${person({ x: 200, y: 660, s: 0.62, jacket: '#7E8C9E', pants: '#5B6475', skin: SKIN[2], dim: 0.15 })}
    ${person({ x: 300, y: 664, s: 0.66, jacket: '#B07B4E', pants: '#4E5566', skin: SKIN[3], dim: 0.12 })}
    ${person({ x: 420, y: 668, s: 0.7, jacket: '#5D6B85', pants: '#3E4556', skin: SKIN[1], hair: '#3B2A1E', dim: 0.08 })}
  </g>

  <!-- Agent, puis comptoir devant -->
  ${agent(1060, 612)}
  <g>
    <polygon points="840,590 1290,590 1312,614 818,614" fill="#F4F4F1"/>
    <rect x="818" y="614" width="494" height="176" fill="#051039"/>
    <rect x="818" y="614" width="494" height="4" fill="#D7141F"/>
    <text x="846" y="660" font-family="Hind, Arial" font-weight="700" font-size="15" letter-spacing="2" fill="#C3C8DA">AIR FRANCE · SKYLAB</text>
    <rect x="1000" y="540" width="96" height="54" rx="4" fill="#2A2F3A"/><rect x="1040" y="592" width="16" height="6" fill="#2A2F3A"/>
    <g class="pass-wrap" transform="translate(920 600)"><g class="bpass" opacity="0">
      <rect x="-34" y="-60" width="68" height="44" rx="3" fill="#FFFFFF" stroke="#C9CCD3"/>
      <rect x="-34" y="-60" width="68" height="5" fill="#D7141F"/>
      <rect x="-26" y="-48" width="30" height="4" fill="#051039"/><rect x="-26" y="-40" width="20" height="3" fill="#8A909B"/>
      <rect x="10" y="-48" width="16" height="24" fill="#16181E" opacity=".8"/>
    </g></g>
    <rect x="890" y="594" width="60" height="8" rx="2" fill="#2A2F3A"/>
    <circle cx="858" cy="584" r="10" fill="#5C1A1A"/><circle class="beacon" cx="858" cy="584" r="10" fill="#FF2A2A" opacity="0"/>
  </g>

  <!-- Tapis bagages -->
  <polygon points="1320,700 1600,700 1600,716 1308,716" fill="url(#belt)"/>
  <line class="rollers" x1="1312" y1="708" x2="1600" y2="708" stroke="#5A606B" stroke-width="10" stroke-dasharray="6 16"/>
  <rect x="1308" y="716" width="292" height="70" fill="#22252C"/>
  <g transform="translate(1390 702)"><g class="bag-act">${suitcase()}</g></g>
  <rect x="1500" y="556" width="100" height="12" fill="#1A1C22"/>${curtain}

  <g class="fx"></g>

  <!-- Passager au premier plan -->
  ${person({ x: 650, y: 830, s: 1.05, jacket: '#1F8A84', pants: '#2B3245', skin: SKIN[0], cls: 'pax', arm: 'pax-arm', extra: '<rect class="passport" x="11" y="-128" width="16" height="22" rx="2" fill="#051039"/>' })}
  `

  const q = (s) => svg.querySelector(s)
  const fx = q('.fx')
  const set = (el, props) => Object.assign(el.style, props)
  ;['.pax-arm', '.agent-arm-l', '.agent-arm-r'].forEach((s) => set(q(s), { transformBox: 'fill-box', transformOrigin: '50% 0%' }))
  ;['.agent-head', '.pax-head', '.bag', '.lid'].forEach((s) => set(q(s), { transformBox: 'fill-box', transformOrigin: '50% 100%' }))
  const rollers = q('.rollers')
  rollers.style.animation = 'roll .5s linear infinite paused'

  async function newBag() {
    const bag = q('.bag-act')
    bag.getAnimations().forEach((a) => a.cancel())
    q('.lid').getAnimations().forEach((a) => a.cancel())
    q('.tag').setAttribute('opacity', 0)
    await bag.animate(
      [{ transform: 'translateY(-420px)' }, { transform: 'translateY(0px)', offset: 0.7 }, { transform: 'translateY(-18px)', offset: 0.85 }, { transform: 'translateY(0px)' }],
      { duration: 700, easing: 'ease-in' },
    ).finished
  }

  return {
    async correct() {
      const arm = q('.pax-arm')
      const passport = q('.passport')
      await arm.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-72deg)' }], { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished
      // Le passeport passe de la main du passager à celle de l'agent.
      const from = toLayer(passport, fx, 19, -117)
      passport.setAttribute('opacity', 0)
      const fly = h('g', { transform: `translate(${from.x} ${from.y})` }, fx)
      const pp = h('rect', { x: -9, y: -12, width: 18, height: 24, rx: 2, fill: '#051039' }, fly)
      const dx = 1022 - from.x
      const dy = 560 - from.y
      await pp.animate(
        [{ transform: 'translate(0px,0px) rotate(0deg)' }, { transform: `translate(${dx / 2}px,${dy / 2 - 70}px) rotate(-20deg)` }, { transform: `translate(${dx}px,${dy}px) rotate(0deg)` }],
        { duration: 650, easing: 'ease-in-out', fill: 'forwards' },
      ).finished
      fly.remove()
      arm.animate([{ transform: 'rotate(-72deg)' }, { transform: 'rotate(0deg)' }], { duration: 400, fill: 'forwards' })
      q('.agent-head').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(8deg) translateY(4px)' }, { transform: 'rotate(0deg)' }], { duration: 500 })
      // Impression de la carte d'embarquement + étiquette bagage.
      q('.bpass').animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'translateY(0px)', opacity: 1 }], { duration: 500, easing: 'ease-out', fill: 'forwards' })
      q('.tag').animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'translateY(0px)' }], { duration: 300, delay: 250, fill: 'forwards' })
      sparkles(fx, 920, 540, 14)
      ui.toast('Bagage enregistré · +10 XP')
      await wait(700)
      rollers.style.animationPlayState = 'running'
      await q('.bag-act').animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(260px)' }], { duration: 1300, easing: 'ease-in', fill: 'forwards' }).finished
      rollers.style.animationPlayState = 'paused'
      q('.bpass').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' })
      passport.setAttribute('opacity', 1)
      await newBag()
    },

    async wrong() {
      ui.vignette()
      q('.beacon').animate([{ opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }, { opacity: 1 }, { opacity: 0 }], { duration: 1600 })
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
      const top = toLayer(q('.bag'), fx, 0, -80)
      burst(fx, top.x, top.y, {
        n: 14,
        colors: ['#1F8A84', '#FFC72C', '#F4F4F1', '#5D6B85', '#E74011', '#28297D'],
        speed: [380, 620],
        angle: [-150, -40],
        gravity: 1100,
        dur: 1500,
        size: [22, 36],
        spin: 540,
        shape: (g, s, col) => h('path', { d: `M${-s / 2},${-s / 3} L${-s / 6},${-s / 2} L${s / 6},${-s / 2} L${s / 2},${-s / 3} L${s / 3},${-s / 8} L${s / 4},${-s / 8} L${s / 4},${s / 2} L${-s / 4},${s / 2} L${-s / 4},${-s / 8} L${-s / 3},${-s / 8} Z`, fill: col }, g),
      })
      q('.agent-arm-l').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(150deg)' }], { duration: 300, fill: 'forwards' })
      q('.agent-arm-r').animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-150deg)' }], { duration: 300, fill: 'forwards' })
      q('.pax-head').animate([0, -10, 10, -10, 10, 0].map((d) => ({ transform: `rotate(${d}deg)` })), { duration: 900 })
      ui.toast('Valise éventrée !')
      await wait(1900)
      q('.agent-arm-l').animate([{ transform: 'rotate(150deg)' }, { transform: 'rotate(0deg)' }], { duration: 400, fill: 'forwards' })
      q('.agent-arm-r').animate([{ transform: 'rotate(-150deg)' }, { transform: 'rotate(0deg)' }], { duration: 400, fill: 'forwards' })
      bag.getAnimations().forEach((a) => a.cancel())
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
      // Le passager part vers la porte, l'avion décolle derrière la baie.
      q('.pax-bob').animate([{ transform: 'translateY(0px)' }, { transform: 'translateY(-7px)' }, { transform: 'translateY(0px)' }], { duration: 380, iterations: 9 })
      q('.pax').animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(1150px)' }], { duration: 3400, easing: 'ease-in', fill: 'forwards' })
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
