// Contenu pédagogique v0.5 : un parcours par métier, trois niveaux, missions en anglais.
// Voir docs/parcours-apprenant.md pour les besoins apprenants qui ont guidé ce contenu.
//
// Types de questions (toutes en anglais ; `fr` = indice court affiché sur demande) :
//  - mcq      : { prompt, choices[], answer, explain, fr }
//  - fill     : { text avec ___, prompt, choices[], answer, explain, fr }
//  - listen   : { say, accent, prompt, choices[], answer, explain, fr }
//  - dialogue : { who, say, accent, prompt, choices[], answer, explain, fr } (on entend la personne, on choisit sa réplique)
//  - order    : { prompt, words[], answer[], explain, fr }
// `scene` sur une question remplace la scène du parcours.
import passenger from './tracks/passenger.js'
import security from './tracks/security.js'
import ramp from './tracks/ramp.js'
import cabin from './tracks/cabin.js'
import flightdeck from './tracks/flightdeck.js'
import career from './tracks/career.js'

export const TRACKS = [passenger, security, ramp, cabin, flightdeck, career]

export const LEVELS = {
  A2: { label: 'A2', name: 'Foundation', fr: 'Bases' },
  B1: { label: 'B1', name: 'Operational', fr: 'Opérationnel' },
  B2: { label: 'B2', name: 'Professional', fr: 'Professionnel' },
  'ICAO 4': { label: 'ICAO 4', name: 'Operational ICAO', fr: 'Niveau 4 OACI' },
}

export const ALL_UNITS = TRACKS.flatMap((t) =>
  t.units.map((u) => ({ ...u, scene: u.scene || t.scene, track: t.id, trackTitle: t.title })),
)

export const sceneFor = (unit, q) => q?.scene || unit.scene || 'flight'
export const findUnit = (id) => ALL_UNITS.find((u) => u.id === id)

// Parcours du métier choisi à l'inscription (premier métier reconnu), sinon le comptoir.
export const trackForJobs = (jobs = []) =>
  TRACKS.find((t) => jobs.some((j) => j === t.job || t.jobs?.includes(j)))?.id || 'passenger'
