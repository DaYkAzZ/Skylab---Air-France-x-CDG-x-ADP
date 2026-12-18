import { burst, sparkles, wait } from './fx.js'
import { place, SKIN } from './people.js'
import { ambientWalkers } from './checkin.js'

// Poste d'inspection filtrage (scène « security ») : tapis, tunnel à rayons X, écran, portique.

const BOTTLE = '<rect x="-6" y="-22" width="12" height="26" rx="3" fill="none" stroke="#FF2A2A" stroke-width="2.5"/><rect x="-3" y="-28" width="6" height="7" fill="none" stroke="#FF2A2A" stroke-width="2.5"/>'

export function buildSecurity(svg, ui) {
  const tiles = Array.from({ length: 21 }, (_, i) => `<rect x="${i * 80}" y="96" width="2" height="520" fill="#D9DDE3"/>`).join('')
  const floorLines = Array.from({ length: 17 }, (_, i) => {
    const x = -800 + i * 200
    return `<line x1="${800 + (x - 800) * 0.55}" y1="640" x2="${x}" y2="900" stroke="#C6CBD2" stroke-width="2"/>`
  }).join('')
  const rollerIn = Array.from({ length: 12 }, (_, i) => `<rect x="${470 + i * 30}" y="706" width="18" height="6" rx="3" fill="#5A606B"/>`).join('')

  svg.innerHTML = `
  <defs><clipPath id="scanclip"><rect x="8" y="8" width="164" height="108" rx="3"/></clipPath></defs>
  <rect width="1600" height="640" fill="#E7EAEE"/>${tiles}
  <rect width="1600" height="96" fill="#2A2E36"/>
  <rect x="0" y="90" width="1600" height="6" fill="#FFC72C"/>
  <g transform="translate(560 26)">
    <rect width="46" height="46" fill="#FFC72C"/>
    <path d="M23,8 L36,14 L36,24 C36,32 30,38 23,40 C16,38 10,32 10,24 L10,14 Z" fill="#16181E"/>
    <text x="60" y="22" font-family="Hind, Arial" font-weight="700" font-size="19" fill="#FFFFFF" letter-spacing="1">CONTRÔLE SÛRETÉ</text>
    <text x="60" y="42" font-family="Hind, Arial" font-size="16" fill="#C3C8DA" letter-spacing="1">SECURITY CHECK</text>
  </g>
  <g transform="translate(1100 140)">
    <rect width="420" height="150" rx="4" fill="#FFFFFF" stroke="#C9CED6"/>
    <text x="20" y="38" font-family="Hind, Arial" font-weight="700" font-size="16" fill="#051039">LIQUIDES · LIQUIDS</text>
    <text x="20" y="66" font-family="Hind, Arial" font-size="14" fill="#4A5272">100 ml max par contenant</text>
    <text x="20" y="88" font-family="Hind, Arial" font-size="14" fill="#4A5272">dans un sac transparent de 1 L</text>
    <rect x="300" y="30" width="34" height="56" rx="6" fill="none" stroke="#051039" stroke-width="3"/><rect x="310" y="20" width="14" height="12" fill="#051039"/>
    <rect x="350" y="46" width="40" height="40" rx="4" fill="none" stroke="#051039" stroke-width="3" stroke-dasharray="5 4"/>
  </g>
  <rect y="640" width="1600" height="260" fill="#D5D9DF"/>${floorLines}
  <g class="L-walk"></g>
  <g class="L-queue"></g>

  <!-- Tapis d'entrée, bac, tunnel -->
  <rect x="460" y="700" width="380" height="20" fill="#3A3F4A"/>${rollerIn}
  <rect x="470" y="720" width="12" height="70" fill="#2A2E36"/><rect x="820" y="720" width="12" height="70" fill="#2A2E36"/>
  <g transform="translate(560 700)"><g class="tray">
    <path d="M-62,-26 L62,-26 L54,0 L-54,0 Z" fill="#8A909B"/>
    <rect x="-40" y="-70" width="80" height="48" rx="8" fill="#1F8A84"/>
    <path d="M-14,-70 L-14,-80 L14,-80 L14,-70" fill="none" stroke="#16181E" stroke-width="5"/>
  </g></g>
  <g>
    <rect x="800" y="520" width="380" height="270" rx="10" fill="#D3D7DE"/>
    <rect x="800" y="520" width="380" height="36" rx="10" fill="#B8BEC8"/>
    <rect x="830" y="600" width="320" height="120" rx="4" fill="#2A2E36"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect class="lead" x="${832 + i * 10}" y="602" width="8" height="116" fill="#4A4F5A"/>`).join('')}
    <rect x="850" y="740" width="280" height="10" fill="#B8BEC8"/>
    <circle cx="1150" cy="540" r="8" fill="#FFC72C"/>
    <text x="826" y="545" font-family="Hind, Arial" font-weight="700" font-size="14" fill="#4A5272" letter-spacing="2">X-RAY</text>
  </g>
  <rect x="1180" y="700" width="180" height="20" fill="#3A3F4A"/>

  <!-- Écran de l'opérateur -->
  <g transform="translate(900 360)">
    <rect x="84" y="120" width="12" height="40" fill="#2A2F3A"/>
    <rect width="180" height="124" rx="6" fill="#1A1C22"/>
    <rect class="scan-bg" x="8" y="8" width="164" height="108" rx="3" fill="#0B1229"/>
    <g clip-path="url(#scanclip)"><g class="scan" opacity="0">
      <rect x="50" y="26" width="80" height="66" rx="10" fill="#E39A3B" opacity=".85"/>
      <rect x="62" y="40" width="20" height="38" rx="3" fill="#3BA0E3"/>
      <rect x="92" y="38" width="28" height="18" rx="3" fill="#3DDC84" opacity=".9"/>
      <g class="bottle" transform="translate(72 70)" opacity="0">${BOTTLE}</g>
    </g></g>
    <text class="scan-ok" x="90" y="108" text-anchor="middle" font-family="'B612 Mono', monospace" font-weight="700" font-size="16" fill="#3DDC84" opacity="0">CLEAR</text>
  </g>

  <!-- Portique de détection -->
  <g transform="translate(1380 440)">
    <rect x="0" y="0" width="22" height="370" fill="#C9CED6"/><rect x="118" y="0" width="22" height="370" fill="#C9CED6"/>
    <rect x="0" y="0" width="140" height="30" rx="4" fill="#B8BEC8"/>
    <circle class="gate-light" cx="70" cy="15" r="9" fill="#5A606B"/>
  </g>
  <g class="fx"></g>
  <g class="L-pax"></g>
  <g class="L-agent"></g>
  <g transform="translate(1380 440)"><rect x="118" y="0" width="22" height="370" fill="#C9CED6" opacity=".92"/></g>`

  const q = (s) => svg.querySelector(s)
  const fx = q('.fx')

  ambientWalkers(q('.L-walk'), 650, [
    { s: 0.48, dir: -1, dur: 19000, delay: 4000, top: '#6E5BA8', skin: SKIN.light, hairStyle: 'long', hair: 'red' },
    { s: 0.5, dir: 1, dur: 23000, delay: 12000, role: 'security', skin: SKIN.deep },
  ])
  const queue = [
    place(q('.L-queue'), 250, 700, 0.7, { top: '#B07B4E', skin: SKIN.brown, hairStyle: 'curly' }),
    place(q('.L-queue'), 360, 704, 0.72, { top: '#7E8C9E', skin: SKIN.light, hair: 'brown' }),
  ]
  const pax = place(q('.L-pax'), 520, 850, 1.1, { top: '#D7141F', pants: '#2B3245', skin: SKIN.light, hair: 'blond', hairStyle: 'long' })
  const officer = place(q('.L-agent'), 1290, 885, 1.15, { role: 'security', skin: SKIN.deep, flip: true })
  const tray = q('.tray')
  const gate = q('.gate-light')

  async function resetTray() {
    tray.getAnimations().forEach((a) => a.cancel())
    q('.scan').setAttribute('opacity', 0)
    q('.bottle').setAttribute('opacity', 0)
    q('.scan-ok').setAttribute('opacity', 0)
    await tray.animate([{ transform: 'translateX(-260px)', opacity: 0 }, { transform: 'translateX(0px)', opacity: 1 }], { duration: 600, easing: 'ease-out' }).finished
  }
  function leadCurtains() {
    svg.querySelectorAll('.lead').forEach((l, i) =>
      l.animate([{ transform: 'skewX(0deg)' }, { transform: 'skewX(14deg)' }, { transform: 'skewX(0deg)' }], { duration: 700, delay: i * 25 }),
    )
  }
  async function scan(bad) {
    leadCurtains()
    await tray.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(420px)' }], { duration: 1100, easing: 'ease-in-out', fill: 'forwards' }).finished
    const sc = q('.scan')
    sc.setAttribute('opacity', 1)
    await sc.animate([{ transform: 'translateX(-90px)' }, { transform: 'translateX(0px)' }], { duration: 700, easing: 'ease-out' }).finished
    if (bad) {
      q('.bottle').setAttribute('opacity', 1)
      q('.bottle').animate([0, 1, 0.2, 1, 0.2, 1].map((o) => ({ opacity: o })), { duration: 900 })
      q('.scan-bg').animate([{ fill: '#0B1229' }, { fill: '#3A0D12' }, { fill: '#0B1229' }], { duration: 900, iterations: 2 })
    } else {
      q('.scan-ok').setAttribute('opacity', 1)
    }
  }

  return {
    async correct() {
      await pax.pose({ armF: [-70, -10] }, 350)
      pax.rest()
      await scan(false)
      officer.mood('happy')
      officer.nod()
      // Le passager passe le portique : feu vert.
      pax.walk(true)
      await pax.mover.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(820px)' }], { duration: 2300, easing: 'ease-in-out', fill: 'forwards' }).finished
      pax.walk(false)
      gate.animate([{ fill: '#5A606B' }, { fill: '#3DDC84' }, { fill: '#3DDC84' }, { fill: '#5A606B' }], { duration: 1400 })
      pax.mood('happy')
      officer.pose({ armF: [-80, -70] }, 300) // geste « c'est bon »
      sparkles(fx, 1450, 520, 16)
      ui.toast('Passage validé · +10 XP')
      await wait(1000)
      officer.rest()
      pax.mood('neutral')
      await pax.mover.animate([{ opacity: 1, transform: 'translateX(820px)' }, { opacity: 0, transform: 'translateX(820px)' }], { duration: 300, fill: 'forwards' }).finished
      pax.mover.getAnimations().forEach((a) => a.cancel())
      await resetTray()
    },

    async wrong() {
      await pax.pose({ armF: [-70, -10] }, 350)
      pax.rest()
      await scan(true)
      ui.vignette()
      gate.animate([{ fill: '#FF2A2A' }, { fill: '#5A606B' }], { duration: 300, iterations: 6 })
      officer.mood('oh')
      await officer.pose({ armF: [-95, -80] }, 250) // « stop »
      pax.panic()
      queue.forEach((c) => (c.mood('oh'), c.pose({ head: -10 }, 200)))
      ui.toast('Liquide interdit !')
      await tray.animate([{ transform: 'translateX(420px)' }, { transform: 'translateX(120px)' }], { duration: 700, easing: 'ease-out', fill: 'forwards' }).finished
      burst(fx, 700, 620, { n: 10, colors: ['#3BA0E3', '#A8D8FF'], speed: [200, 380], angle: [-140, -40], gravity: 900, dur: 900, size: [6, 12] })
      officer.mood('sad')
      await officer.shake()
      await wait(400)
      ;[officer, pax, ...queue].forEach((c) => (c.rest(), c.mood('neutral')))
      tray.getAnimations().forEach((a) => a.cancel())
      q('.scan').setAttribute('opacity', 0)
      q('.bottle').setAttribute('opacity', 0)
    },

    async finish() {
      ui.banner('Contrôle terminé · direction la porte')
      await scan(false)
      pax.walk(true)
      await pax.mover.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(820px)' }], { duration: 2300, easing: 'ease-in-out', fill: 'forwards' }).finished
      gate.animate([{ fill: '#3DDC84' }, { fill: '#5A606B' }], { duration: 1200 })
      officer.wave(3)
      await pax.mover.animate([{ transform: 'translateX(820px)' }, { transform: 'translateX(1210px)' }], { duration: 1800, easing: 'ease-in', fill: 'forwards' }).finished
      pax.walk(false)
    },
  }
}
