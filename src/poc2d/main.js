// POC de rendu 2.5D : SVG + Web Animations API, sans moteur 3D.
// Même scénarios que l'app (bonne / mauvaise réponse / fin de mission) pour comparer avec la 3D.
import '../theme/tokens.css'
import './poc.css'
import { buildFlight } from './flight.js'
import { buildCheckin } from './checkin.js'

const QUESTIONS = {
  checkin: {
    tag: 'Check-in & terminal',
    prompt: 'Un passager vous tend son passeport au comptoir. Que dites-vous ?',
    choices: ['Give me the passport.', 'Good morning! May I see your passport, please?', 'Passport now, please, quickly.', 'You have passport?'],
    answer: 1,
  },
  flight: {
    tag: 'Vol · vocabulaire',
    prompt: 'Comment dit-on « carte d\'embarquement » ?',
    choices: ['Boarding pass', 'Flying ticket', 'Gate card', 'Check card'],
    answer: 0,
  },
}

const svg = document.getElementById('stage')
const stage = document.querySelector('.poc-stage')
const card = document.getElementById('card')
const banner = document.getElementById('banner')
const meter = document.getElementById('meter')

let sceneId = new URLSearchParams(location.search).get('scene') === 'flight' ? 'flight' : 'checkin'
let scene
let busy = false

const ui = {
  vignette() {
    stage.classList.remove('ko-flash')
    void stage.offsetWidth
    stage.classList.add('ko-flash')
  },
  shake() {
    svg.animate([0, -10, 9, -7, 5, -3, 0].map((d, i) => ({ transform: `translate(${d}px, ${i % 2 ? 4 : -4}px)` })), { duration: 500 })
  },
  banner(text) {
    banner.textContent = text
    banner.classList.remove('on')
    void banner.offsetWidth
    banner.classList.add('on')
  },
  toast(text) {
    const t = document.createElement('div')
    t.className = 'poc-pop'
    t.textContent = text
    stage.appendChild(t)
    setTimeout(() => t.remove(), 1500)
  },
}

function mount(id) {
  sceneId = id
  busy = false
  banner.classList.remove('on')
  scene = id === 'flight' ? buildFlight(svg, ui) : buildCheckin(svg, ui)
  document.querySelectorAll('.poc-tabs button').forEach((b) => b.classList.toggle('active', b.dataset.scene === id))
  history.replaceState(null, '', `?scene=${id}`)
  renderCard()
}

function renderCard(locked = -1) {
  const qd = QUESTIONS[sceneId]
  card.innerHTML = `
    <span class="poc-chip">${qd.tag}</span>
    <h2>${qd.prompt}</h2>
    <div class="poc-choices">
      ${qd.choices
        .map((c, i) => {
          const st = locked < 0 ? '' : i === qd.answer ? 'right' : i === locked ? 'wrong' : ''
          return `<button class="poc-choice ${st}" data-i="${i}" ${locked >= 0 ? 'disabled' : ''}><span>${String.fromCharCode(65 + i)}</span>${c}</button>`
        })
        .join('')}
    </div>`
}

async function run(type) {
  if (busy) return
  if (type === 'reset') return mount(sceneId)
  busy = true
  stage.dataset.busy = '1'
  try {
    await scene[type]()
  } finally {
    busy = false
    stage.dataset.busy = ''
  }
}

card.addEventListener('click', async (e) => {
  const b = e.target.closest('.poc-choice')
  if (!b || busy) return
  const i = Number(b.dataset.i)
  renderCard(i)
  await run(i === QUESTIONS[sceneId].answer ? 'correct' : 'wrong')
  renderCard()
})
document.querySelector('.poc-actions').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]')
  if (b) run(b.dataset.act)
})
document.querySelector('.poc-tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-scene]')
  if (b && !busy) mount(b.dataset.scene)
})

// Comparatif affiché à la demande.
const panel = document.getElementById('comparePanel')
document.getElementById('compare').addEventListener('click', () => (panel.hidden = !panel.hidden))
panel.innerHTML = `
  <h3>2.5D (ce POC) ou 3D (l'app) ?</h3>
  <table>
    <tr><th></th><th>2.5D · SVG</th><th>3D · Three.js</th></tr>
    <tr><td>JS à charger pour la scène</td><td><b>26 ko</b> (9 ko compressé)</td><td>1,1 Mo (305 ko compressé)</td></tr>
    <tr><td>Démarrage</td><td>immédiat</td><td>chargement + compilation des shaders</td></tr>
    <tr><td>Mobile d'entrée de gamme</td><td>fluide, peu de batterie</td><td>qualité réduite automatiquement</td></tr>
    <tr><td>Rendu</td><td>illustration nette, très « signalétique »</td><td>volumes, lumière, caméra libre</td></tr>
    <tr><td>Nouvelle scène métier</td><td>dessin + quelques animations</td><td>modélisation + éclairage + caméra</td></tr>
    <tr><td>Effet « waouh »</td><td>moyen, dépend de l'illustration</td><td>fort (crash, looping, profondeur)</td></tr>
  </table>
  <p>Teste les deux sur ton téléphone : ce POC est sur <code>/poc-2d.html</code>, la 3D sur <code>/</code>.</p>`

// Mesure : images/s et nombre d'éléments SVG.
let frames = 0
let last = performance.now()
function tick(t) {
  frames++
  if (t - last >= 1000) {
    meter.textContent = `${Math.round((frames * 1000) / (t - last))} img/s · ${svg.querySelectorAll('*').length} éléments SVG`
    frames = 0
    last = t
  }
  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)

document.fonts?.ready.then(() => mount(sceneId))
mount(sceneId)
