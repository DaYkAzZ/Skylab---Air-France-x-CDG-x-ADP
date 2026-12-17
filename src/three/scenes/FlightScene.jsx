import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Plane from '../Plane.jsx'
import Particles from '../Particles.jsx'
import { SkyDome, Clouds, Airport } from '../World.jsx'
import { useDirector, rigCamera, clamp, easeInOut, easeOut, lerp } from '../common/director.js'

// Scène « vol » (Alphabet OTAN, ATC, physique du vol, page d'accueil).
//   correct -> tonneau + boost + étincelles
//   wrong   -> moteur en feu (ou décrochage en mode physique), vrille, explosion, avion de remplacement
//   fail    -> crash final
//   finish  -> descente à travers les nuages et atterrissage

const v1 = new THREE.Vector3()
const v2 = new THREE.Vector3()

function Arrow({ color, rotation, innerRef }) {
  return (
    <group rotation={rotation}>
      <group ref={innerRef}>
        <mesh position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 1.2, 8]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <coneGeometry args={[0.14, 0.3, 10]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

export default function FlightScene({ event, mode = 'quiz', accent = '#0ea5e9', forces = false, tier }) {
  const plane = useRef()
  const engines = useRef([])
  const gear = useRef()
  const fx = useRef()
  const smoke = useRef()
  const flash = useRef()
  const cloudsNear = useRef()
  const cloudsSea = useRef()
  const airport = useRef()
  const arrows = useRef({})
  const speed = useRef(22)
  const shake = useRef(0)
  const { st, once, idle } = useDirector(event)

  const wind = () => speed.current
  const engineWorld = (i, out) => {
    const e = engines.current[i]
    if (!e) return out.set(0, 0, 0)
    return e.getWorldPosition(out).add(v2.set(0, 0, 0.4).applyQuaternion(plane.current.quaternion))
  }
  const setArrow = (k, s) => arrows.current[k] && arrows.current[k].scale.setScalar(Math.max(0.001, s))

  useFrame(({ clock, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const time = clock.elapsedTime
    const s = st.current
    s.t += dt
    const p = plane.current
    if (!p) return

    const bob = Math.sin(time * 1.3) * 0.12
    let x = Math.sin(time * 0.4) * 0.25,
      y = bob,
      z = 0,
      rx = Math.sin(time * 1.3 + 1) * 0.03,
      rz = Math.sin(time * 0.7) * 0.06
    let targetSpeed = 22
    let camPos = [5.5, 2.1, 8]
    let look = [0, -0.2, -1]
    let lift = 1,
      weight = 1,
      thrust = 1,
      drag = 1

    if (s.phase === 'correct') {
      const k = clamp(s.t / 1.3)
      rz += easeInOut(k) * Math.PI * 2
      y += Math.sin(k * Math.PI) * 1.1
      rx += Math.sin(k * Math.PI) * 0.18
      targetSpeed = 70
      lift = thrust = 1 + Math.sin(k * Math.PI) * 0.5
      once('burst', () =>
        fx.current.emit({ count: 60, position: p.position, spread: 1.5, randomVel: 6, life: 0.9, size: 0.12, grow: -0.5, color: [3, 2.4, 0.6], color2: [0.2, 1.6, 3], drag: 2 }),
      )
      if (k < 1)
        for (const sx of [-2.5, 2.5]) {
          p.localToWorld(v1.set(sx, 0, 0.35))
          fx.current.emit({ count: 2, position: v1, spread: 0.05, randomVel: 0.3, velocity: [0, 0, 6], life: 0.7, size: 0.1, grow: -0.6, color: [0.4, 2.5, 4], color2: [3, 1.5, 0.3] })
        }
      if (s.t > 1.6) idle()
    }

    if (s.phase === 'wrong' || s.phase === 'fail') {
      targetSpeed = 9
      // en mode physique : décrochage (nez haut, perte de portance) avant la chute
      const stall = forces ? clamp(s.t / 0.6) : 0
      once('hit', () => {
        shake.current = 0.5
        if (!forces)
          fx.current.emit({ count: 40, position: engineWorld(0, v1), spread: 0.3, randomVel: 3, life: 0.6, size: 0.35, grow: 1.5, color: [6, 3, 0.8], color2: [1.5, 0.2, 0] })
        flash.current.intensity = forces ? 0 : 25
      })
      if (s.t < 1.7) {
        const k = clamp((s.t - 0.15) / 1.55)
        if (forces) {
          rx += Math.sin(stall * Math.PI * 0.5) * 0.55 * (1 - k)
          lift = 1 - stall
          weight = 1 + stall * 0.6
          drag = 1 + stall
        }
        rz += Math.pow(k, 1.6) * Math.PI * 3
        rx -= k * 1.0
        y -= k * k * 4.2
        x -= k * 2.4
        z -= k * 5
        look = [x * 0.5, -0.2 + y * 0.55, -1 + z * 0.5]
        engineWorld(0, v1)
        if (!forces || k > 0.3) {
          fx.current.emit({ count: 3, position: v1, spread: 0.2, randomVel: 0.6, life: 0.45, size: 0.3, grow: 0.5, color: [5, 2.2, 0.4], color2: [1.2, 0.1, 0] })
          smoke.current.emit({ count: 2, position: v1, spread: 0.25, randomVel: 0.4, life: 1.6, size: 0.22, grow: 2.4, color: '#45454d', color2: '#a1a1aa', drag: 0.5 })
        }
      } else {
        once('boom', () => {
          const at = p.position.clone()
          shake.current = 1.3
          flash.current.position.copy(at)
          flash.current.intensity = 160
          fx.current.emit({ count: 140, position: at, spread: 0.8, randomVel: 7, life: 1.1, size: 0.55, grow: 2.2, color: [8, 4, 1], color2: [1.4, 0.15, 0], drag: 2.5 })
          fx.current.emit({ count: 40, position: at, spread: 0.3, randomVel: 14, life: 0.5, size: 0.12, grow: -0.5, color: [6, 6, 4], drag: 1 })
          smoke.current.emit({ count: 60, position: at, spread: 1.2, randomVel: 3, life: 2.8, size: 0.7, grow: 3, color: '#27272a', color2: '#a1a1aa', drag: 1.2 })
          smoke.current.emit({ count: 30, position: at, spread: 0.6, randomVel: 9, life: 1.8, size: 0.16, grow: 0, color: '#e2e8f0', color2: '#475569', gravity: 9, drag: 0.3 })
        })
        let visible = false
        if (s.phase === 'wrong' && s.t > 2.7) {
          const k = clamp((s.t - 2.7) / 1.3)
          const e = easeOut(k)
          visible = true
          z = lerp(16, 0, e)
          y = lerp(3, y, e)
          x = lerp(-3, x, e)
          rz += (1 - e) * 0.6
          targetSpeed = lerp(40, 22, e)
          if (k >= 1) idle()
        }
        if (!visible) {
          p.visible = false
          for (const k of ['lift', 'weight', 'thrust', 'drag']) setArrow(k, 0)
          speed.current = lerp(speed.current, targetSpeed, 1 - Math.exp(-dt * 3))
          rigCamera(camera, { pos: camPos, look: [p.position.x * 0.5, -1.5, -3], dt, shake, frame: mode === 'hero' ? 0 : 0.24 })
          flash.current.intensity *= Math.exp(-dt * 6)
          return
        }
      }
    }

    if (s.phase === 'finish') {
      const t = s.t
      const kd = easeInOut(clamp(t / 2.4))
      cloudsSea.current.position.y = lerp(0, 16, kd)
      cloudsNear.current.position.y = lerp(0, 14, kd)
      airport.current.visible = t > 0.6
      airport.current.position.y = lerp(-60, -3.15, easeOut(clamp((t - 0.4) / 2.6)))
      gear.current.visible = t > 0.8
      const touch = 3.6
      const kt = clamp(t / touch)
      y = lerp(bob, 0, kt)
      x = lerp(x, 0, kt)
      rz *= 1 - kt
      rx = t < touch ? lerp(rx, 0.1, kt) : lerp(0.1, 0, clamp((t - touch) / 0.8))
      targetSpeed = t < touch ? lerp(22, 14, kt) : lerp(14, 0, clamp((t - touch) / 3.5))
      if (t > touch)
        once('touch', () => {
          for (const gx of [-0.45, 0.45]) {
            p.localToWorld(v1.set(gx, -0.7, 0.1))
            smoke.current.emit({ count: 14, position: v1, spread: 0.2, randomVel: 0.8, life: 1.4, size: 0.18, grow: 3, color: '#f1f5f9', color2: '#cbd5e1' })
          }
          shake.current = 0.25
        })
      camPos = [lerp(5.5, 6.5, kt), lerp(2.1, 0.2, kt), lerp(8, 6.5, kt)]
      look = [0, -0.4, -1.5]
      lift = weight = 1
      thrust = 1 - kt * 0.7
    } else if (mode !== 'hero') {
      cloudsSea.current.position.y = 0
      cloudsNear.current.position.y = 0
    }

    p.position.set(x, y, z)
    p.rotation.set(rx, 0, rz)
    p.visible = true

    if (forces) {
      const pulse = 1 + Math.sin(time * 4) * 0.05
      setArrow('lift', lift * pulse)
      setArrow('weight', weight * pulse)
      setArrow('thrust', thrust * pulse)
      setArrow('drag', drag * pulse)
    }

    if (s.phase === 'idle' && Math.random() < (tier === 'low' ? 0.3 : 0.6))
      for (const i of [0, 1])
        fx.current.emit({ count: 1, position: engineWorld(i, v1), spread: 0.04, randomVel: 0.05, life: 0.8, size: 0.08, grow: 1.5, color: [0.7, 0.75, 0.85], color2: [0.1, 0.1, 0.15] })

    speed.current = lerp(speed.current, targetSpeed, 1 - Math.exp(-dt * 3))

    if (mode === 'hero') {
      const a = 0.75 + Math.sin(time * 0.15) * 0.45
      rigCamera(camera, { pos: [Math.sin(a) * 8.5, 1.6 + Math.sin(time * 0.2) * 0.6, Math.cos(a) * 8.5], look: [0, 0, 0], dt, snap: true, frame: 0.36 })
    } else rigCamera(camera, { pos: camPos, look, dt, shake })
    flash.current.intensity *= Math.exp(-dt * 6)
  })

  const n = tier === 'low' ? 0.5 : 1
  return (
    <>
      <fog attach="fog" args={['#D9E1E8', 45, 180]} />
      <hemisphereLight args={['#dbe6f3', '#8a94a6', 1.0]} />
      <directionalLight position={[-20, 12, -30]} intensity={2.1} color="#FFF4E5" />
      <directionalLight position={[10, 6, 10]} intensity={0.7} color="#cfdcec" />
      <SkyDome />
      <group>
        <Plane ref={plane} engines={engines} gear={gear} livery={mode === 'hero' ? 'partner' : 'skylab'} />
      </group>
      {forces && (
        <ForceArrows plane={plane} arrows={arrows} />
      )}
      <Particles ref={fx} max={tier === 'low' ? 400 : 900} additive getWind={wind} />
      <Particles ref={smoke} max={tier === 'low' ? 300 : 700} flat getWind={wind} />
      <pointLight ref={flash} color="#ff8a3d" intensity={0} distance={30} decay={1.5} />
      <Clouds ref={cloudsNear} speed={speed} count={Math.round(16 * n)} area={[70, 0]} y={[-3, 5]} />
      <Clouds ref={cloudsSea} speed={speed} count={Math.round(44 * n)} area={[160, 0]} y={[-9, -7]} sea />
      <Airport ref={airport} speed={speed} />
    </>
  )
}

// Les 4 forces suivent la position de l'avion mais restent alignées sur le monde
// (la portance pointe toujours vers le haut, même pendant le tonneau).
function ForceArrows({ plane, arrows }) {
  const g = useRef()
  useFrame(() => {
    if (!plane.current || !g.current) return
    g.current.position.copy(plane.current.position)
    g.current.visible = plane.current.visible
  })
  const set = (k) => (el) => (arrows.current[k] = el)
  return (
    <group ref={g}>
      <Arrow color={[0.3, 2.2, 0.6]} rotation={[0, 0, 0]} innerRef={set('lift')} />
      <Arrow color={[2.4, 1.2, 0.2]} rotation={[Math.PI, 0, 0]} innerRef={set('weight')} />
      <group position={[0, 0, -2]}>
        <Arrow color={[0.3, 1.2, 3]} rotation={[-Math.PI / 2, 0, 0]} innerRef={set('thrust')} />
      </group>
      <group position={[0, 0, 2.1]}>
        <Arrow color={[2.6, 0.3, 0.3]} rotation={[Math.PI / 2, 0, 0]} innerRef={set('drag')} />
      </group>
    </group>
  )
}
