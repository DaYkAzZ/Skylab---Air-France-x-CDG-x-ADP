import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// Machine à états commune à toutes les scènes.
// Événements du quiz -> phases : correct | wrong | fail | finish
const PHASE = { correct: 'correct', wrong: 'wrong', fail: 'fail', land: 'finish' }

export function useDirector(event) {
  const st = useRef({ phase: 'idle', t: 0, fired: {}, n: 0 })
  useEffect(() => {
    if (!event) return
    const phase = PHASE[event.type]
    if (phase) st.current = { phase, t: 0, fired: {}, n: st.current.n + 1, variant: Math.random() }
  }, [event?.id])
  const once = (k, fn) => {
    if (!st.current.fired[k]) {
      st.current.fired[k] = true
      fn()
    }
  }
  const idle = () => (st.current = { phase: 'idle', t: 0, fired: {}, n: st.current.n })
  return { st, once, idle }
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
export const easeOut = (k) => 1 - Math.pow(1 - k, 3)
export const lerp = THREE.MathUtils.lerp
// pic 0 -> 1 -> 0 sur [a, b]
export const bump = (t, a, b) => (t < a || t > b ? 0 : Math.sin(((t - a) / (b - a)) * Math.PI))

const P = new THREE.Vector3()
const L = new THREE.Vector3()
const R = new THREE.Vector3()

// Caméra : glisse vers `pos`, regarde `look`, secousse, et cadre le sujet
// dans l'espace libre (à droite du panneau sur desktop, au-dessus sur mobile).
export function rigCamera(camera, { pos, look, dt, shake, frame = 0.24, snap = false, pull = 1.4 }) {
  const narrow = window.innerWidth <= 700
  L.set(...look)
  P.set(...pos)
  if (narrow) P.sub(L).multiplyScalar(pull).add(L)
  if (snap) camera.position.copy(P)
  else camera.position.lerp(P, 1 - Math.exp(-dt * 2.5))
  if (shake && shake.current > 0.001) {
    camera.position.x += (Math.random() - 0.5) * shake.current * 0.5
    camera.position.y += (Math.random() - 0.5) * shake.current * 0.5
    shake.current *= Math.exp(-dt * 3.5)
  }
  camera.lookAt(L)
  const dist = camera.position.distanceTo(L)
  if (!narrow && frame) {
    R.set(1, 0, 0).applyQuaternion(camera.quaternion)
    camera.lookAt(L.addScaledVector(R, -dist * frame))
  } else if (narrow) {
    L.y -= dist * 0.14
    camera.lookAt(L)
  }
}
