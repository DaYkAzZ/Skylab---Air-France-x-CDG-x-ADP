// Personnages articulés pour le POC 2.5D.
// Vue 3/4 tournée vers la droite, pieds en (0, 0), ~250 unités de haut.
// Articulations : épaules, coudes, hanches, genoux, cou. Visage : yeux qui clignent, sourcils, bouche (humeur).
// Chaque segment tourne autour de son articulation (transform-origin en unités locales).

let uid = 0

export const SKIN = { light: '#F0C9A8', tan: '#C68E6A', brown: '#8D5A3B', deep: '#5E3A26' }
const HAIR = { black: '#1D1A19', brown: '#4A2F21', blond: '#C9A15B', grey: '#9A9A9A', red: '#8E3B1E' }

const ROLES = {
  passenger: { top: '#1F8A84', pants: '#2B3245', shoes: '#16181E' },
  // Tenues d'après photos de référence (voir docs/direction-artistique.md) :
  // escale et PNC en bleu marine avec chemise blanche et foulard tricolore, pilote en veste marine à galons dorés,
  // sûreté en tenue sombre marquée SÛRETÉ, piste en gilet haute visibilité et bandes réfléchissantes.
  agent: { top: '#0A1A4A', pants: '#0A1A4A', shoes: '#16181E', lapels: true, scarf: true, badge: true },
  security: { top: '#1B2133', pants: '#1B2133', shoes: '#0E0F12', armband: true, shirt: '#BFD3E6' },
  ramp: { top: '#16267A', pants: '#16267A', shoes: '#16181E', vest: '#FFC72C', ears: true, bands: true },
  marshaller: { top: '#16267A', pants: '#16267A', shoes: '#16181E', vest: '#E74011', ears: true, bands: true },
  crew: { top: '#0A1A4A', pants: '#0A1A4A', shoes: '#16181E', lapels: true, scarf: true, badge: true, belt: true },
  pilot: { top: '#0B1229', pants: '#0B1229', shoes: '#0E0F12', lapels: true, tie: true, cuffs: 4, hat: 'pilot' },
}

// Points d'articulation (repère local)
const J = {
  shoulderF: [19, -194],
  shoulderB: [-15, -194],
  elbow: 48, // longueur du bras
  hipF: [8, -110],
  hipB: [-8, -110],
  knee: 54,
  neck: [2, -204],
}

function arm(side, o, skin, item = '') {
  const [sx, sy] = side === 'f' ? J.shoulderF : J.shoulderB
  const sleeve = o.top
  const shade = side === 'b' ? 'filter:brightness(.82)' : ''
  const band = o.armband && side === 'f' ? `<rect x="${sx - 7.5}" y="${sy + 14}" width="15" height="9" fill="#FFC72C"/>` : ''
  const vest = ''
  return `
    <g class="j-arm-${side}" style="transform-origin:${sx}px ${sy}px;${shade}">
      <rect x="${sx - 7}" y="${sy - 4}" width="14" height="${J.elbow + 6}" rx="7" fill="${sleeve}"/>${band}${vest}
      <g class="j-fore-${side}" style="transform-origin:${sx}px ${sy + J.elbow}px">
        <rect x="${sx - 6.5}" y="${sy + J.elbow - 6}" width="13" height="46" rx="6.5" fill="${sleeve}"/>
        ${o.cuffs ? Array.from({ length: o.cuffs }, (_, i) => `<rect x="${sx - 6.5}" y="${sy + J.elbow + 26 - i * 4}" width="13" height="2.2" fill="#D4AF37"/>`).join('') : ''}
        <rect x="${sx - 5.5}" y="${sy + J.elbow + 30}" width="11" height="6" fill="${skin}"/>
        <circle cx="${sx}" cy="${sy + J.elbow + 42}" r="7.5" fill="${skin}"/>
        <g class="j-item-${side}" transform="translate(${sx} ${sy + J.elbow + 42})">${item}</g>
      </g>
    </g>`
}

function leg(side, o) {
  const [hx, hy] = side === 'f' ? J.hipF : J.hipB
  const shade = side === 'b' ? 'filter:brightness(.8)' : ''
  return `
    <g class="j-leg-${side}" style="transform-origin:${hx}px ${hy}px;${shade}">
      <rect x="${hx - 9}" y="${hy - 4}" width="18" height="${J.knee + 8}" rx="8" fill="${o.legs || o.pants}"/>
      <g class="j-shin-${side}" style="transform-origin:${hx}px ${hy + J.knee}px">
        <rect x="${hx - 8}" y="${hy + J.knee - 6}" width="16" height="56" rx="7" fill="${o.legs || o.pants}"/>${o.bands ? `<rect x="${hx - 8}" y="${hy + J.knee + 22}" width="16" height="5" fill="#E6E9EE"/><rect x="${hx - 8}" y="${hy + J.knee + 32}" width="16" height="5" fill="#E6E9EE"/>` : ''}
        <path d="M${hx - 9},${hy + 102} L${hx + 6},${hy + 102} C${hx + 16},${hy + 102} ${hx + 21},${hy + 106} ${hx + 21},${hy + 110} L${hx - 9},${hy + 110} Z" fill="${o.shoes}"/>
      </g>
    </g>`
}

function hair(style, color, o) {
  const back = {
    long: `<path d="M-16,-236 C-22,-210 -20,-188 -8,-182 L10,-190 L10,-236 Z" fill="${color}"/>`,
    bun: `<circle cx="-14" cy="-238" r="10" fill="${color}"/>`,
  }[style] || ''
  const front = {
    short: `<path d="M-16,-232 C-18,-256 22,-260 24,-236 C16,-244 2,-246 -16,-232 Z" fill="${color}"/>`,
    curly: `<g fill="${color}"><circle cx="-10" cy="-244" r="10"/><circle cx="2" cy="-250" r="11"/><circle cx="14" cy="-247" r="10"/><circle cx="-14" cy="-232" r="8"/></g>`,
    long: `<path d="M-17,-230 C-18,-258 24,-262 24,-236 C14,-246 -2,-246 -10,-236 L-12,-222 Z" fill="${color}"/>`,
    bun: `<path d="M-16,-232 C-18,-256 22,-260 24,-236 C14,-246 0,-246 -16,-232 Z" fill="${color}"/>`,
    bald: '',
  }[style] || ''
  let hat = ''
  if (o.hat === 'cap')
    hat = `<path d="M-18,-236 C-18,-258 22,-260 22,-238 Z" fill="${o.capColor}"/><path d="M14,-239 L34,-236 L34,-233 L14,-235 Z" fill="${o.capColor}"/><rect x="-1" y="-252" width="8" height="6" fill="#FFC72C"/>`
  if (o.hat === 'pilot')
    hat = `<path d="M-19,-238 L-16,-256 L24,-258 L26,-240 Z" fill="#0B1229"/><rect x="-19" y="-242" width="45" height="5" fill="#C9A24A"/><path d="M14,-238 L34,-236 L32,-232 L14,-234 Z" fill="#16181E"/><circle cx="4" cy="-250" r="4" fill="#C9A24A"/>`
  const ears = o.ears
    ? `<path d="M-14,-236 C-12,-266 26,-266 26,-236" fill="none" stroke="#2A2E36" stroke-width="5"/><rect x="-17" y="-236" width="11" height="18" rx="4" fill="#FFC72C"/><rect x="-17" y="-236" width="11" height="18" rx="4" fill="none" stroke="#2A2E36" stroke-width="2"/>`
    : ''
  return { back, front: front + hat + ears }
}

function face() {
  return `
    <g class="j-eyes"><circle cx="9" cy="-228" r="2.6" fill="#16181E"/><circle cx="19" cy="-228" r="2.4" fill="#16181E"/></g>
    <g class="j-brows"><rect x="5" y="-236" width="8" height="2.2" rx="1" fill="#2A1F1A"/><rect x="16" y="-236" width="7" height="2.2" rx="1" fill="#2A1F1A"/></g>
    <path d="M23,-226 L27,-218 L22,-217" fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.6" stroke-linecap="round"/>
    <g class="j-mouth">
      <path class="m-neutral" d="M12,-211 L21,-211.5" stroke="#5A2A22" stroke-width="2.2" stroke-linecap="round"/>
      <path class="m-happy" d="M10,-213 C12,-206 21,-206 23,-213 Z" fill="#7A2E26"/>
      <ellipse class="m-oh" cx="16" cy="-210" rx="3.6" ry="4.6" fill="#5A2A22"/>
      <path class="m-sad" d="M11,-208 C13,-214 20,-214 22,-208" fill="none" stroke="#5A2A22" stroke-width="2.2" stroke-linecap="round"/>
    </g>`
}

function torso(o) {
  let d = `<path d="M-22,-202 Q-30,-202 -30,-190 L-24,-114 Q-24,-104 -16,-104 L20,-104 Q28,-104 28,-114 L33,-190 Q33,-202 24,-202 Z" fill="${o.top}"/>`
  if (o.vest)
    d += `<path d="M-24,-196 L28,-196 L26,-118 L-21,-118 Z" fill="${o.vest}"/><rect x="-23" y="-160" width="50" height="6" fill="#E6E9EE"/><rect x="-22" y="-138" width="49" height="6" fill="#E6E9EE"/>`
  if (o.shirt) d += `<path d="M-22,-202 Q-30,-202 -30,-190 L-27,-150 L31,-150 L33,-190 Q33,-202 24,-202 Z" fill="${o.shirt}"/><path d="M2,-202 L14,-202 L8,-194 Z" fill="#E8EEF5"/>`
  if (o.lapels) {
    // veste croisée : col en V sur chemise blanche, revers plus sombres, rangée de boutons
    d += `<path d="M-6,-202 L22,-202 L8,-168 Z" fill="#F4F4F1"/>`
    d += `<path d="M-6,-202 L-2,-202 L8,-168 L4,-160 Z" fill="rgba(0,0,0,.28)"/><path d="M22,-202 L18,-202 L8,-168 L12,-160 Z" fill="rgba(0,0,0,.28)"/>`
    d += `<circle cx="9" cy="-150" r="2" fill="#C9A24A"/><circle cx="9" cy="-132" r="2" fill="#C9A24A"/>`
  }
  if (o.scarf)
    // foulard noué bleu, blanc, rouge
    d += `<path d="M-2,-201 L18,-201 L14,-193 L2,-193 Z" fill="#F4F4F1"/><path d="M0,-198 L16,-198 L12,-192 L4,-192 Z" fill="#1E3A8A"/><circle cx="8" cy="-190" r="3.2" fill="#D7141F"/><path d="M6,-189 L1,-174 L6,-176 Z" fill="#D7141F"/><path d="M10,-189 L14,-176 L9,-177 Z" fill="#1E3A8A"/>`
  if (o.belt) d += `<rect x="-24" y="-118" width="51" height="5" fill="#D7141F"/>`
  if (o.tie) d += `<path d="M2,-202 L14,-202 L8,-196 Z" fill="#F4F4F1"/><path d="M6,-197 L10,-197 L12,-170 L8,-164 L4,-170 Z" fill="#0B1229"/>`
  if (o.badge) d += `<rect x="12" y="-178" width="13" height="8" rx="1" fill="#F4F4F1"/><rect x="12" y="-178" width="13" height="2.5" fill="#D7141F"/>`
  if (o.armband) d += `<text x="-14" y="-150" font-family="Hind, Arial" font-weight="700" font-size="9" fill="#FFC72C" letter-spacing=".5">SÛRETÉ</text><rect x="12" y="-178" width="13" height="8" rx="1" fill="#F4F4F1"/>`
  return d
}

/**
 * Renvoie le SVG d'un personnage. Les animations sont pilotées par controller().
 * opts : { role, skin, hair, hairStyle, top, pants, itemF, itemB, mood, flip }
 */
export function person(opts = {}) {
  const id = `rig${++uid}`
  const o = { ...ROLES[opts.role || 'passenger'] }
  if (opts.top) o.top = opts.top
  if (opts.pants) o.pants = opts.pants
  if (opts.skirt) o.legs = opts.legs || '#2B2A30'
  const skin = opts.skin || SKIN.tan
  const hc = HAIR[opts.hair] || opts.hair || HAIR.black
  const hs = hair(opts.hairStyle || 'short', hc, o)
  const [nx, ny] = J.neck
  const svg = `
  <g class="rig ${id}" data-mood="${opts.mood || 'neutral'}"${opts.flip ? ' style="transform:scaleX(-1)"' : ''}>
    <ellipse class="j-shadow" cx="2" cy="1" rx="34" ry="6" fill="#000" opacity=".13"/>
    <g class="j-body" style="transform-origin:0px 0px">
      ${leg('b', o)}
      ${arm('b', o, skin, opts.itemB)}
      ${hs.back}
      ${torso(o)}
      ${leg('f', o)}
      ${opts.skirt ? `<path d="M-25,-118 L28,-118 L31,-62 L-27,-62 Z" fill="${o.pants}"/><path d="M-25,-118 L28,-118 L28,-112 L-25,-112 Z" fill="rgba(0,0,0,.15)"/>${o.belt ? '<rect x="-25" y="-120" width="53" height="5" fill="#D7141F"/>' : ''}` : ''}
      <g class="j-head" style="transform-origin:${nx}px ${ny}px">
        <rect x="-5" y="-214" width="14" height="16" fill="${skin}"/>
        <ellipse cx="4" cy="-228" rx="19" ry="21" fill="${skin}"/>
        <ellipse cx="-8" cy="-226" rx="4" ry="6" fill="${skin}" style="filter:brightness(.9)"/>
        ${face()}
        ${hs.front}
      </g>
      ${arm('f', o, skin, opts.itemF)}
    </g>
  </g>`
  return { id, svg }
}

/** Contrôleur d'un personnage déjà inséré dans le DOM. */
export function controller(root, id) {
  const el = root.querySelector(`.${id}`)
  const q = (s) => el.querySelector(s)
  const parts = {
    body: q('.j-body'),
    head: q('.j-head'),
    armF: q('.j-arm-f'),
    foreF: q('.j-fore-f'),
    armB: q('.j-arm-b'),
    foreB: q('.j-fore-b'),
    legF: q('.j-leg-f'),
    shinF: q('.j-shin-f'),
    legB: q('.j-leg-b'),
    shinB: q('.j-shin-b'),
    eyes: q('.j-eyes'),
    brows: q('.j-brows'),
  }
  const angle = {}
  let walking = []

  // Clignement des yeux, délai aléatoire pour éviter les personnages synchrones.
  parts.eyes.style.transformOrigin = '14px -228px'
  parts.eyes.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1)', offset: 0.94 }, { transform: 'scaleY(.1)', offset: 0.97 }, { transform: 'scaleY(1)' }], {
    duration: 3200 + Math.random() * 2600,
    iterations: Infinity,
    delay: -Math.random() * 3000,
  })
  // Respiration
  const breath = parts.body.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(1.012)' }, { transform: 'scaleY(1)' }], {
    duration: 2800 + Math.random() * 800,
    iterations: Infinity,
    easing: 'ease-in-out',
    delay: -Math.random() * 2000,
  })

  function rot(name, to, dur = 300, easing = 'cubic-bezier(.3,.7,.3,1)') {
    const p = parts[name]
    const from = angle[name] || 0
    angle[name] = to
    p.getAnimations().forEach((a) => a.cancel())
    return p.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: dur, easing, fill: 'forwards' })
  }

  const api = {
    el,
    parts,
    /** pose({ armF:[épaule, coude], armB:[…], legF:[hanche, genou], legB:[…], head }) */
    pose(p, dur = 300) {
      const anims = []
      const pair = (a, b, v) => {
        if (!v) return
        anims.push(rot(a, v[0], dur))
        anims.push(rot(b, v[1] ?? 0, dur))
      }
      pair('armF', 'foreF', p.armF)
      pair('armB', 'foreB', p.armB)
      pair('legF', 'shinF', p.legF)
      pair('legB', 'shinB', p.legB)
      if (p.head != null) anims.push(rot('head', p.head, dur))
      return Promise.all(anims.map((a) => a.finished))
    },
    rest(dur = 350) {
      return api.pose({ armF: [0, 0], armB: [0, 0], legF: [0, 0], legB: [0, 0], head: 0 }, dur)
    },
    mood(m) {
      el.dataset.mood = m
      const lift = m === 'oh' ? -4 : m === 'sad' ? 2 : 0
      parts.brows.animate([{ transform: `translateY(${lift}px)` }], { duration: 150, fill: 'forwards' })
    },
    walk(on = true, speed = 1) {
      walking.forEach((a) => a.cancel())
      walking = []
      if (!on) return api.rest(200)
      const d = 620 / speed
      const swing = (p, a, b, delayFrac = 0) =>
        walking.push(
          parts[p].animate([{ transform: `rotate(${a}deg)` }, { transform: `rotate(${b}deg)` }, { transform: `rotate(${a}deg)` }], {
            duration: d,
            iterations: Infinity,
            easing: 'ease-in-out',
            delay: -d * delayFrac,
          }),
        )
      swing('legF', -26, 24)
      swing('legB', 24, -26)
      swing('shinF', 0, 30, 0.25)
      swing('shinB', 30, 0, 0.25)
      swing('armF', 22, -24)
      swing('armB', -22, 24)
      swing('foreF', -18, -6)
      swing('foreB', -6, -18)
      walking.push(parts.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-5px)' }, { transform: 'translateY(0)' }], { duration: d / 2, iterations: Infinity }))
    },
    async nod() {
      await rot('head', 10, 160).finished
      await rot('head', -3, 180).finished
      await rot('head', 0, 150).finished
    },
    async shake() {
      for (const a of [-9, 9, -8, 8, 0]) await rot('head', a, 110).finished
    },
    async wave(times = 3) {
      await api.pose({ armF: [-150, -20] }, 260)
      for (let i = 0; i < times; i++) {
        await rot('foreF', -55, 170).finished
        await rot('foreF', -5, 170).finished
      }
      await api.pose({ armF: [0, 0] }, 300)
    },
    async cheer() {
      api.mood('happy')
      await api.pose({ armF: [-160, -10], armB: [160, 10] }, 260)
      await parts.body.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(0)' }], { duration: 420, easing: 'ease-out' }).finished
      await api.pose({ armF: [0, 0], armB: [0, 0] }, 300)
    },
    async panic() {
      api.mood('oh')
      await api.pose({ armF: [-150, -40], armB: [150, 40] }, 220)
    },
    async jump(h = 30) {
      await parts.body.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-h}px)` }, { transform: 'translateY(0)' }], { duration: 400, easing: 'ease-out' }).finished
    },
    stopIdle() {
      breath.cancel()
    },
  }
  return api
}

/** Insère un personnage à (x, y) avec une échelle, renvoie son contrôleur. */
export function place(layer, x, y, s, opts) {
  const { id, svg } = person(opts)
  const ns = 'http://www.w3.org/2000/svg'
  const g = document.createElementNS(ns, 'g')
  g.setAttribute('transform', `translate(${x} ${y}) scale(${s})`)
  // conteneur animable (déplacements) : pas d'attribut transform dessus
  g.innerHTML = `<g class="mover">${svg}</g>`
  layer.appendChild(g)
  const c = controller(g, id)
  c.mover = g.firstElementChild
  c.wrap = g
  return c
}
