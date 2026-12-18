// Registre des scènes métier 2.5D. Chaque build(svg, ui, opts) dessine la scène et renvoie
// { correct(), wrong(), finish() } : des promesses résolues à la fin de l'animation.
import './scenes.css'
import { buildCheckin } from './checkin.js'
import { buildSecurity } from './security.js'
import { buildRamp } from './ramp.js'
import { buildCabin } from './cabin.js'
import { buildFlight } from './flight.js'

export const SCENES = {
  terminal: buildCheckin,
  security: buildSecurity,
  ramp: buildRamp,
  cabin: buildCabin,
  flight: buildFlight,
}

// Abscisse du centre de l'action de chaque scène (repère 1600 × 900), pour le cadrage sur écran étroit.
export const FOCUS = {
  terminal: 960,
  security: 880,
  ramp: 1000,
  cabin: 800,
  flight: 1010,
}
