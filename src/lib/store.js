import { useCallback, useEffect, useRef, useState } from 'react'
import { TRACKS, ALL_UNITS } from '../data/lessons.js'

// Premier jet : tout est stocké en localStorage (pas encore de backend).
const KEY = 'skylab.v1'

export const RANKS = [
  { level: 1, xp: 0, title: 'Passager', stripes: 1 },
  { level: 2, xp: 100, title: 'Stagiaire piste', stripes: 1 },
  { level: 3, xp: 250, title: 'Agent d\'escale', stripes: 2 },
  { level: 4, xp: 450, title: 'Élève pilote', stripes: 2 },
  { level: 5, xp: 700, title: 'Copilote', stripes: 3 },
  { level: 6, xp: 1000, title: 'Commandant de bord', stripes: 3 },
  { level: 7, xp: 1400, title: 'Instructeur', stripes: 4 },
  { level: 8, xp: 2000, title: 'Légende du ciel', stripes: 4 },
]

export const BADGES = [
  { id: 'first', title: 'Premier vol', icon: 'flight_takeoff', desc: 'Terminer une première mission' },
  { id: 'perfect', title: 'Sans turbulence', icon: 'verified', desc: 'Une mission sans aucune erreur' },
  { id: 'combo5', title: 'Pilote automatique', icon: 'local_fire_department', desc: 'Combo de 5 bonnes réponses' },
  { id: 'phoenix', title: 'Phénix', icon: 'restart_alt', desc: 'Finir une mission après 2 crashs' },
  { id: 'track', title: 'Fluent in Aviation', icon: 'translate', desc: 'Terminer un parcours métier en entier' },
  { id: 'streak3', title: 'Long-courrier', icon: 'calendar_month', desc: '3 jours d\'affilée' },
]

// Une destination par mission : chaque leçon est un « vol » depuis CDG.
export const DESTINATIONS = ['JFK', 'LHR', 'NRT', 'YUL', 'DXB', 'SIN', 'GRU', 'CPT', 'SFO', 'SYD']
export const destinationFor = (unitId) => DESTINATIONS[ALL_UNITS.findIndex((u) => u.id === unitId) % DESTINATIONS.length]

const blank = () => ({
  profile: null, // fiche d'inscription
  xp: 0,
  units: {}, // unitId -> { stars, best, plays }
  badges: [],
  streak: { count: 0, last: null },
  dailyXp: { date: null, xp: 0 },
})

const load = () => {
  try {
    return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return blank()
  }
}

export const rankFor = (xp) => {
  let r = RANKS[0]
  for (const k of RANKS) if (xp >= k.xp) r = k
  const next = RANKS.find((k) => k.xp > xp)
  const progress = next ? (xp - r.xp) / (next.xp - r.xp) : 1
  return { ...r, next, progress }
}

// La première mission de chaque niveau est ouverte (on peut démarrer à son niveau),
// les suivantes s'ouvrent quand la précédente du même niveau est terminée.
export const isUnlocked = (state, trackId, index) => {
  if (index === 0) return true
  const track = TRACKS.find((t) => t.id === trackId)
  const prev = track.units[index - 1]
  if (prev.level !== track.units[index].level) return true
  return !!state.units[prev.id]
}

const today = () => new Date().toISOString().slice(0, 10)
const yesterday = () => new Date(Date.now() - 864e5).toISOString().slice(0, 10)

export function useProgress() {
  const [state, setState] = useState(load)
  const ref = useRef(state)
  ref.current = state

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  const saveProfile = useCallback((profile) => setState((s) => ({ ...s, profile })), [])

  const reset = useCallback(() => setState(blank()), [])

  // Enregistre la fin d'une mission, renvoie un résumé (XP gagnée, nouveaux badges, montée de niveau).
  const completeUnit = useCallback(
    ({ unitId, correct, total, mistakes, maxCombo, crashes }) => {
      const accuracy = correct / Math.max(1, correct + mistakes)
      const stars = mistakes === 0 ? 3 : accuracy >= 0.75 ? 2 : 1
      const xpGain = correct * 10 + (mistakes === 0 ? 30 : 0) + Math.max(0, maxCombo - 2) * 5
      const summary = { stars, xpGain, accuracy, newBadges: [], levelUp: null }

      {
        const s = ref.current
        const before = rankFor(s.xp)
        const xp = s.xp + xpGain
        const after = rankFor(xp)
        const prev = s.units[unitId]
        const units = {
          ...s.units,
          [unitId]: { stars: Math.max(stars, prev?.stars || 0), plays: (prev?.plays || 0) + 1 },
        }

        // streak
        const t = today()
        let streak = s.streak
        if (streak.last !== t) streak = { count: streak.last === yesterday() ? streak.count + 1 : 1, last: t }
        const dailyXp = s.dailyXp.date === t ? { date: t, xp: s.dailyXp.xp + xpGain } : { date: t, xp: xpGain }

        const earned = new Set(s.badges)
        const award = (id) => {
          if (!earned.has(id)) {
            earned.add(id)
            summary.newBadges.push(BADGES.find((b) => b.id === id))
          }
        }
        award('first')
        if (mistakes === 0) award('perfect')
        if (maxCombo >= 5) award('combo5')
        if (crashes >= 2) award('phoenix')
        if (TRACKS.some((tr) => tr.units.every((u) => units[u.id]))) award('track')
        if (streak.count >= 3) award('streak3')

        if (after.level > before.level) summary.levelUp = after
        const next = { ...s, xp, units, streak, dailyXp, badges: [...earned] }
        ref.current = next
        setState(next)
      }
      return summary
    },
    [],
  )

  return { state, saveProfile, completeUnit, reset }
}

export const DAILY_GOAL = 50
export const totalUnits = ALL_UNITS.length
