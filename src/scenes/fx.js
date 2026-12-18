// Petits outils d'animation SVG (Web Animations API, aucun moteur).
// Règle : une transformation CSS animée écrase l'attribut `transform` du même élément,
// donc on place avec un <g transform> et on anime un enfant.

const NS = 'http://www.w3.org/2000/svg'

export const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const rand = (a, b) => a + Math.random() * (b - a)
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export function h(tag, attrs = {}, parent) {
  const e = document.createElementNS(NS, tag)
  for (const k in attrs) e.setAttribute(k, attrs[k])
  if (parent) parent.appendChild(e)
  return e
}

// Coordonnées de (x, y) du repère de `node` exprimées dans le repère de `layer`.
export function toLayer(node, layer, x = 0, y = 0) {
  const p = layer.ownerSVGElement.createSVGPoint()
  p.x = x
  p.y = y
  return p.matrixTransform(node.getScreenCTM()).matrixTransform(layer.getScreenCTM().inverse())
}

function centred(e) {
  e.style.transformBox = 'fill-box'
  e.style.transformOrigin = 'center'
  return e
}

// Bouffée (fumée, poussière) : grossit, dérive et s'efface.
export function puff(layer, x, y, { r = 10, color = '#4A4F5A', dx = 0, dy = 0, scale = 3, dur = 1200, delay = 0, opacity = 0.85 } = {}) {
  const c = centred(h('circle', { cx: x, cy: y, r, fill: color }, layer))
  const a = c.animate(
    [
      { transform: 'translate(0px,0px) scale(.6)', opacity },
      { transform: `translate(${dx}px,${dy}px) scale(${scale})`, opacity: 0 },
    ],
    { duration: dur, delay, easing: 'cubic-bezier(.15,.6,.3,1)', fill: 'both' },
  )
  a.onfinish = () => c.remove()
}

// Gerbe balistique : particules, étincelles, débris, vêtements…
// shape : 'circle' | 'rect' | 'star' | fonction (g) => élément
export function burst(layer, x, y, { n = 20, colors = ['#FFC72C'], speed = [150, 400], angle = [-170, -10], gravity = 900, dur = 1100, size = [6, 14], shape = 'circle', spin = 360 } = {}) {
  for (let i = 0; i < n; i++) {
    const g = h('g', { transform: `translate(${x} ${y})` }, layer)
    const s = rand(...size)
    const col = pick(colors)
    let e
    if (typeof shape === 'function') e = shape(g, s, col)
    else if (shape === 'rect') e = h('rect', { x: -s / 2, y: -s / 3, width: s, height: (s * 2) / 3, rx: 2, fill: col }, g)
    else if (shape === 'star') {
      const k = s / 10
      e = h('path', { d: `M0,${-10 * k} L${2.5 * k},${-2.5 * k} L${10 * k},0 L${2.5 * k},${2.5 * k} L0,${10 * k} L${-2.5 * k},${2.5 * k} L${-10 * k},0 L${-2.5 * k},${-2.5 * k}Z`, fill: col }, g)
    } else e = h('circle', { r: s / 2, fill: col }, g)
    const a = (rand(...angle) * Math.PI) / 180
    const v = rand(...speed)
    const vx = Math.cos(a) * v
    const vy = Math.sin(a) * v
    const rot = rand(-spin, spin)
    const frames = []
    for (let k = 0; k <= 10; k++) {
      const t = ((k / 10) * dur) / 1000
      frames.push({
        transform: `translate(${vx * t}px,${vy * t + 0.5 * gravity * t * t}px) rotate(${(rot * k) / 10}deg) scale(${k < 2 ? 0.4 + k * 0.3 : 1})`,
        opacity: k > 7 ? (10 - k) / 3 : 1,
      })
    }
    const anim = e.animate(frames, { duration: dur, easing: 'linear', fill: 'both', delay: rand(0, 80) })
    anim.onfinish = () => g.remove()
  }
}

export function sparkles(layer, x, y, n = 16) {
  burst(layer, x, y, { n, colors: ['#FFC72C', '#FFFFFF', '#FFF4E5'], speed: [120, 320], angle: [-180, 0], gravity: 260, dur: 900, size: [10, 22], shape: 'star', spin: 180 })
}

// Seeded random pour des décors identiques à chaque montage.
export function seeded(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
