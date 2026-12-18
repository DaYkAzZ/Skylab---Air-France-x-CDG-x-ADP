import { burst, h, puff, rand, sparkles, toLayer, wait } from './fx.js'
import { planeDefs, planeSvg } from './flight.js'
import { place, SKIN } from './people.js'

// Aire de trafic (scène « ramp ») : avion au poste, placeur, tapis à bagages, tracteur et chariots.

const WAND = '<rect x="-4" y="-2" width="8" height="48" rx="4" fill="#FF6A1A"/><rect x="-4" y="30" width="8" height="16" rx="4" fill="#FFD2B0"/>'
const BAGS = ['#C8111C', '#28297D', '#1F8A84', '#16181E', '#B07B4E', '#5D6B85']

function cart(x, y, cls, seed) {
  const bags = [0, 1, 2, 3].map((i) => `<rect x="${8 + i * 34}" y="${-58 - (i % 2) * 8}" width="30" height="${38 + (i % 2) * 8}" rx="5" fill="${BAGS[(i + seed) % BAGS.length]}"/>`).join('')
  return `<g transform="translate(${x} ${y})"><g class="${cls}">
    ${bags}
    <rect x="0" y="-20" width="150" height="22" rx="3" fill="#8A909B"/>
    <rect x="-2" y="-62" width="4" height="44" fill="#6B717C"/><rect x="148" y="-62" width="4" height="44" fill="#6B717C"/>
    <circle cx="26" cy="6" r="11" fill="#16181E"/><circle cx="124" cy="6" r="11" fill="#16181E"/>
    <rect x="-18" y="-10" width="20" height="5" fill="#6B717C"/>
  </g></g>`
}

function cone(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="cone">
    <path d="M-7,-40 L7,-40 L16,0 L-16,0 Z" fill="#FF6A1A"/><path d="M-10,-24 L10,-24 L12,-16 L-12,-16 Z" fill="#F4F4F1"/>
    <rect x="-20" y="-2" width="40" height="6" rx="2" fill="#E2531A"/></g></g>`
}

export function buildRamp(svg, ui) {
  svg.innerHTML = `
  <defs>
    <linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5D7FAE"/><stop offset="1" stop-color="#D9E1E8"/></linearGradient>
    ${planeDefs('r')}
  </defs>
  <rect width="1600" height="440" fill="url(#rsky)"/>
  <!-- Tour de contrôle et coque du terminal 2E vus depuis l'aire de trafic -->
  <g transform="translate(1470 0)">
    <rect x="-7" y="150" width="14" height="200" fill="#A7B0BC"/>
    <path d="M-34,150 L34,150 L26,124 L-26,124 Z" fill="#7F8FA3"/>
    <path d="M-38,124 L38,124 L30,112 L-30,112 Z" fill="#DCE2EA"/>
    <rect x="-2" y="88" width="4" height="24" fill="#A7B0BC"/>
  </g>
  <rect x="0" y="330" width="1600" height="110" fill="#8FA3BF"/>
  <g fill="#C9D3DE">${Array.from({ length: 33 }, (_, i) => `<rect x="${i * 50}" y="330" width="3" height="110"/>`).join('')}</g>
  <path d="M-80,350 C120,228 1480,228 1680,350 L1680,336 C1480,214 120,214 -80,336 Z" fill="#E6E9EE"/>
  <path d="M-80,336 C120,214 1480,214 1680,336 L1680,350 C1480,262 120,262 -80,350 Z" fill="#B7BFCA"/>
  <g stroke="#D4DAE2" stroke-width="3">${Array.from({ length: 24 }, (_, i) => { const x = -40 + i * 72; return `<line x1="${x}" y1="${340 - 0.9 * Math.sin((Math.PI * (x + 80)) / 1760) * 90}" x2="${x}" y2="${348 - 0.6 * Math.sin((Math.PI * (x + 80)) / 1760) * 70}"/>` }).join('')}</g>
  <rect x="1320" y="350" width="280" height="40" fill="#9AA3AE"/><rect x="1300" y="350" width="40" height="90" fill="#8A929C"/>
  <rect y="440" width="1600" height="460" fill="#C3C8D0"/>
  <path d="M1600,520 C1200,560 900,600 820,900" fill="none" stroke="#FFC72C" stroke-width="10"/>
  <rect y="440" width="1600" height="4" fill="#AEB4BD"/>
  <line x1="0" y1="560" x2="1600" y2="560" stroke="#B5BBC4" stroke-width="3"/>
  <ellipse cx="760" cy="668" rx="470" ry="22" fill="#000" opacity=".12"/>
  <g class="L-back"></g>
  <g transform="translate(760 520) scale(2.3)"><g class="plane-act">${planeSvg('r', 'partner')}</g></g>
  <g class="pushtug" opacity="0" transform="translate(1250 672)"><g class="pushtug-act">
    <rect x="-70" y="-40" width="140" height="40" rx="6" fill="#E6E7EA"/><rect x="-40" y="-62" width="60" height="26" rx="4" fill="#2A2E36"/>
    <circle cx="-44" cy="4" r="13" fill="#16181E"/><circle cx="44" cy="4" r="13" fill="#16181E"/></g></g>

  <!-- Tapis à bagages (belt loader) -->
  <g>
    <rect x="1010" y="690" width="230" height="34" rx="6" fill="#E6E7EA"/>
    <rect x="1170" y="650" width="60" height="44" rx="4" fill="#2A2E36"/>
    <circle cx="1040" cy="726" r="13" fill="#16181E"/><circle cx="1200" cy="726" r="13" fill="#16181E"/>
    <polygon points="992,588 1006,580 1236,678 1222,690" fill="#2A2E36"/>
    <line class="belt-lines" x1="1000" y1="585" x2="1230" y2="684" stroke="#5A606B" stroke-width="6" stroke-dasharray="10 12"/>
  </g>
  <g class="L-mid"></g>
  ${cone(330, 690)}${cone(1290, 700)}
  <g class="fx"></g>
  ${cart(260, 830, 'cart1', 0)}${cart(440, 830, 'cart2', 2)}
  <g transform="translate(640 830)"><g class="tug">
    <rect x="0" y="-52" width="130" height="52" rx="8" fill="#FFC72C"/>
    <rect x="16" y="-96" width="62" height="46" rx="4" fill="#2A2E36"/><rect x="22" y="-90" width="50" height="30" rx="2" fill="#8FA3BF"/>
    <circle cx="30" cy="4" r="15" fill="#16181E"/><circle cx="104" cy="4" r="15" fill="#16181E"/>
    <rect x="-24" y="-12" width="26" height="6" fill="#6B717C"/>
  </g></g>
  <g class="cones-front">${cone(940, 860, 1.3)}${cone(1010, 872, 1.3)}</g>
  <g class="L-front"></g>`

  const q = (s) => svg.querySelector(s)
  const fx = q('.fx')
  q('.gear').setAttribute('opacity', 1)
  q('.belt-lines').style.animation = 'roll .4s linear infinite paused'
  q('.belt-lines').style.animationDirection = 'reverse'

  const loader = place(q('.L-mid'), 1290, 770, 0.95, { role: 'ramp', skin: SKIN.tan, flip: true })
  const marshal = place(q('.L-front'), 1440, 860, 1.1, { role: 'marshaller', skin: SKIN.brown, flip: true, itemF: WAND, itemB: WAND })
  const buddy = place(q('.L-back'), 360, 640, 0.6, { role: 'ramp', skin: SKIN.light })
  // Le placeur agite ses bâtons en continu (« viens vers moi »).
  let idle = true
  ;(async () => {
    while (marshal.el.isConnected) {
      if (idle) await marshal.pose({ armF: [-100, -50], armB: [100, 50] }, 450)
      if (idle) await marshal.pose({ armF: [-100, -110], armB: [100, 110] }, 450)
      if (!idle) await wait(300)
    }
  })()

  async function bagUp() {
    const c = h('g', { transform: 'translate(1225 668)' }, fx)
    const b = h('rect', { x: -16, y: -26, width: 32, height: 26, rx: 4, fill: BAGS[Math.floor(rand(0, 6))] }, c)
    q('.belt-lines').style.animationPlayState = 'running'
    await b.animate([{ transform: 'translate(0px,0px)' }, { transform: 'translate(-222px,-96px)', opacity: 1 }, { transform: 'translate(-232px,-100px)', opacity: 0 }], { duration: 1500, easing: 'linear' }).finished
    q('.belt-lines').style.animationPlayState = 'paused'
    c.remove()
  }

  return {
    async correct() {
      idle = false
      await loader.pose({ armF: [-120, -60], armB: [120, 60] }, 300)
      loader.rest()
      bagUp()
      marshal.mood('happy')
      await marshal.pose({ armF: [-170, -20], armB: [170, 20] }, 350) // bâtons croisés au-dessus de la tête
      sparkles(fx, 1400, 520, 14)
      ui.toast('Bagage en soute · +10 XP')
      loader.mood('happy')
      await loader.pose({ armF: [-90, -100] }, 300)
      await wait(900)
      loader.rest()
      loader.mood('neutral')
      idle = true
    },

    async wrong() {
      idle = false
      ui.vignette()
      marshal.panic()
      if (Math.random() < 0.5) {
        // Variante A : freinage brutal, le dernier chariot se renverse.
        const tug = q('.tug')
        await tug.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(120px)' }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).finished
        ui.shake()
        Object.assign(q('.cart1').style, { transformBox: 'fill-box', transformOrigin: '100% 100%' })
        q('.cart2').animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(60px)' }], { duration: 300, fill: 'forwards' })
        q('.cart1').animate([{ transform: 'translateX(0px) rotate(0deg)' }, { transform: 'translateX(40px) rotate(68deg)' }], { duration: 500, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' })
        await wait(350)
        burst(fx, 360, 780, { n: 10, colors: BAGS, speed: [260, 520], angle: [-160, -20], gravity: 1300, dur: 1200, size: [24, 34], shape: 'rect', spin: 220 })
        ui.toast('Chariot renversé !')
      } else {
        // Variante B : le tracteur fauche les cônes.
        const tug = q('.tug')
        await tug.animate([{ transform: 'translateX(0px)' }, { transform: 'translateX(330px)' }], { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished
        ui.shake()
        svg.querySelectorAll('.cones-front .cone').forEach((c, i) => {
          Object.assign(c.style, { transformBox: 'fill-box', transformOrigin: 'center' })
          c.animate(
            Array.from({ length: 9 }, (_, k) => {
              const t = k / 8
              return { transform: `translate(${(160 + i * 90) * t}px, ${-260 * t + 300 * t * t}px) rotate(${(500 + i * 200) * t}deg)` }
            }),
            { duration: 1000, fill: 'forwards' },
          )
        })
        for (let i = 0; i < 6; i++) puff(fx, 950 + rand(-30, 30), 860, { r: 14, color: '#E9ECEF', dy: -60, dx: rand(-60, 60), dur: 900 })
        ui.toast('Cônes percutés !')
      }
      loader.panic()
      buddy.panic()
      await wait(1500)
      marshal.mood('sad')
      await marshal.shake()
      for (const s of ['.tug', '.cart1', '.cart2']) q(s).getAnimations().forEach((a) => a.cancel())
      svg.querySelectorAll('.cone').forEach((c) => c.getAnimations().forEach((a) => a.cancel()))
      ;[marshal, loader, buddy].forEach((c) => (c.rest(), c.mood('neutral')))
      idle = true
    },

    async finish() {
      idle = false
      ui.banner('Pushback · bon vol !')
      marshal.mood('happy')
      marshal.pose({ armF: [-90, -90], armB: [90, 90] }, 300)
      loader.wave(4)
      buddy.wave(4)
      const tug = q('.pushtug')
      tug.setAttribute('opacity', 1)
      const dist = -1500
      q('.pushtug-act').animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${dist}px)` }], { duration: 5200, easing: 'ease-in', fill: 'forwards' })
      await q('.plane-act').animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${dist / 2.3}px)` }], { duration: 5200, easing: 'ease-in', fill: 'forwards' }).finished
    },
  }
}
