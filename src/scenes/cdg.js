// Décor Paris-CDG, terminal 2E : la voûte en coque elliptique vue dans l'axe, comme sur les photos du hall.
// Arcs de béton clair, peau de lattes couleur bois, maillage de spots ronds, pignon vitré lumineux au fond,
// sol en pierre et moquette rouge des salles d'embarquement. Dessin original d'après photos de référence
// (aucune photo n'est intégrée) : voir docs/direction-artistique.md.

const TAU = Math.PI

// Point de la voûte à la profondeur s (1 = premier plan) et à l'angle th (0 = pied droit, π = pied gauche).
function vaultPoint(vx, vy, s, th) {
  return [vx + 1150 * s * Math.cos(th), vy + s * (560 - 1080 * Math.sin(th))]
}
const f = (n) => n.toFixed(1)

function arch(vx, vy, s) {
  const [x0, y0] = vaultPoint(vx, vy, s, TAU)
  const [x1, y1] = vaultPoint(vx, vy, s, 0)
  return `M${f(x0)},${f(y0)} A${f(1150 * s)} ${f(1080 * s)} 0 0 1 ${f(x1)},${f(y1)}`
}

/**
 * Hall 2E en perspective centrale. Renvoie { defs, svg } à insérer avant les personnages.
 * opts : id (préfixe des dégradés), vx / vy (point de fuite), end (profondeur du pignon vitré),
 *        carpet (moquette rouge au centre), warm (teinte des lattes).
 */
export function hall2E({ id = 'h', vx = 800, vy = 330, end = 0.15, carpet = true } = {}) {
  const ribs = [1.6, 1.2, 0.9, 0.68, 0.52, 0.4, 0.31, 0.24, 0.19]
  const far = 2.2

  // Lattes longitudinales (lignes de fuite de la peau de la voûte)
  let slats = ''
  for (let i = 1; i < 48; i++) {
    const th = (i / 48) * TAU
    const [a, b] = vaultPoint(vx, vy, end, th)
    const [c, d] = vaultPoint(vx, vy, far, th)
    slats += `<line x1="${f(a)}" y1="${f(b)}" x2="${f(c)}" y2="${f(d)}" stroke="${i % 2 ? '#B98353' : '#9C6A41'}" stroke-width="${i % 2 ? 5 : 3}"/>`
  }

  // Spots ronds : un maillage entre les arcs
  let lights = ''
  const depths = []
  for (let k = 0; k < ribs.length - 1; k++) {
    const a = ribs[k + 1]
    const b = ribs[k]
    depths.push(a + (b - a) * 0.33, a + (b - a) * 0.66)
  }
  for (const s of depths) {
    for (let j = 0; j < 11; j++) {
      const th = TAU * (0.1 + (0.8 * j) / 10)
      const [x, y] = vaultPoint(vx, vy, s, th)
      if (y < -20 || x < -20 || x > 1620) continue
      lights += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(1.6, 6.5 * s))}" fill="#FFF4D8"/>`
    }
  }

  // Arcs de béton (du fond vers l'avant pour que les plus proches recouvrent)
  const ribSvg = [...ribs]
    .reverse()
    .map((s) => {
      const w = Math.max(4, 46 * s)
      return `<path d="${arch(vx, vy, s)}" fill="none" stroke="#8F8A82" stroke-width="${f(w + 6 * s)}"/><path d="${arch(vx, vy, s)}" fill="none" stroke="#ECE8E1" stroke-width="${f(w)}"/>`
    })
    .join('')

  // Pignon vitré du fond
  const [ex0, ey0] = vaultPoint(vx, vy, end, TAU)
  const [ex1] = vaultPoint(vx, vy, end, 0)
  const endPath = `${arch(vx, vy, end)} Z`
  const mull = Array.from({ length: 9 }, (_, i) => {
    const x = ex0 + ((ex1 - ex0) * (i + 1)) / 10
    return `<rect x="${f(x - 1.2)}" y="${f(vy - 200)}" width="2.4" height="${f(ey0 - vy + 200)}" fill="#C9D3DE"/>`
  }).join('')

  // Sol : pierre claire, joints en perspective, moquette rouge
  const P = (w, s) => `${f(vx + w * s)},${f(vy + 560 * s)}`
  const floor = `<polygon points="${P(-1150, end)} ${P(1150, end)} ${P(1150, far)} ${P(-1150, far)}" fill="#CFC8BD"/>`
  let joints = ''
  for (let w = -1100; w <= 1100; w += 220) joints += `<line x1="${f(vx + w * end)}" y1="${f(vy + 560 * end)}" x2="${f(vx + w * far)}" y2="${f(vy + 560 * far)}" stroke="#BDB5A8" stroke-width="2"/>`
  for (const s of [0.2, 0.27, 0.36, 0.48, 0.64, 0.86, 1.15]) joints += `<line x1="${f(vx - 1150 * s)}" y1="${f(vy + 560 * s)}" x2="${f(vx + 1150 * s)}" y2="${f(vy + 560 * s)}" stroke="#BDB5A8" stroke-width="${f(2.4 * s + 0.6)}"/>`
  const rug = carpet ? `<polygon points="${P(-330, end)} ${P(330, end)} ${P(330, far)} ${P(-330, far)}" fill="#8E1F2B"/><polygon points="${P(-330, end)} ${P(330, end)} ${P(330, 0.32)} ${P(-330, 0.32)}" fill="#A3303C"/>` : ''

  const defs = `
    <linearGradient id="${id}-ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B3A24"/><stop offset=".7" stop-color="#8A5A36"/><stop offset="1" stop-color="#A9764A"/></linearGradient>
    <linearGradient id="${id}-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD3E8"/><stop offset=".75" stop-color="#F4F7FA"/><stop offset="1" stop-color="#FFFFFF"/></linearGradient>
    <radialGradient id="${id}-glow" cx="${vx}" cy="${vy + 40}" r="520" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".75"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}-shade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A0F08" stop-opacity=".45"/><stop offset=".35" stop-color="#1A0F08" stop-opacity="0"/></linearGradient>`

  const svg = `
  <g class="cdg-hall">
    <rect width="1600" height="900" fill="url(#${id}-ceil)"/>
    ${slats}
    ${lights}
    <path d="${endPath}" fill="url(#${id}-glass)"/>
    <g>${mull}</g>
    <rect x="${f(ex0)}" y="${f(ey0 - 30)}" width="${f(ex1 - ex0)}" height="4" fill="#C9D3DE"/>
    ${floor}${joints}${rug}
    ${ribSvg}
    <rect width="1600" height="900" fill="url(#${id}-shade)"/>
    <ellipse cx="${vx}" cy="${vy + 60}" rx="520" ry="300" fill="url(#${id}-glow)"/>
  </g>`
  return { defs, svg }
}

// Panneau de porte façon CDG : pastille noire arrondie, pictogramme écran, lettre de zone en blanc.
export function gateSign(x, y, s = 1, label = 'K') {
  return `
  <g transform="translate(${x} ${y}) scale(${s})">
    <line x1="30" y1="-160" x2="30" y2="0" stroke="#3A3F4A" stroke-width="2"/><line x1="150" y1="-160" x2="150" y2="0" stroke="#3A3F4A" stroke-width="2"/>
    <rect width="190" height="64" rx="32" fill="#111216"/>
    <rect x="28" y="18" width="36" height="26" rx="3" fill="none" stroke="#F4F4F1" stroke-width="4"/><rect x="38" y="44" width="16" height="5" fill="#F4F4F1"/>
    <text x="128" y="48" text-anchor="middle" font-family="Archivo, Arial" font-weight="900" font-size="40" fill="#F4F4F1">${label}</text>
  </g>`
}

// Panneau directionnel jaune de Paris-CDG, suspendu.
export function yellowSign(x, y, text, picto = 'K', w = 380) {
  return `
  <g transform="translate(${x} ${y})">
    <line x1="40" y1="-200" x2="40" y2="0" stroke="#3A3F4A" stroke-width="2"/><line x1="${w - 40}" y1="-200" x2="${w - 40}" y2="0" stroke="#3A3F4A" stroke-width="2"/>
    <rect width="${w}" height="50" fill="#FFC72C"/>
    <rect x="8" y="8" width="34" height="34" fill="#16181E"/><text x="25" y="34" text-anchor="middle" font-family="Archivo, Arial" font-weight="900" font-size="22" fill="#FFC72C">${picto}</text>
    <text x="56" y="32" font-family="Hind, Arial" font-weight="700" font-size="19" fill="#16181E" letter-spacing="1">${text}</text>
  </g>`
}
