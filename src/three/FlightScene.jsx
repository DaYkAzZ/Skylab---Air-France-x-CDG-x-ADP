import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import Plane from './Plane.jsx'
import Particles from './Particles.jsx'
import { SkyDome, Clouds, Airport } from './World.jsx'

// Scène 3D pilotée par des « événements » du quiz :
//   correct -> tonneau + boost + étincelles
//   wrong   -> moteur en feu, vrille, explosion, puis avion de remplacement
//   fail    -> crash final (pas de remplacement)
//   land    -> descente à travers les nuages et atterrissage sur la piste

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2)
const easeOut = (k) => 1 - Math.pow(1 - k, 3)
const lerp = THREE.MathUtils.lerp

const v1 = new THREE.Vector3()
const v2 = new THREE.Vector3()
const look = new THREE.Vector3(0, -0.2, -1)

const PHASE = { correct: 'boost', wrong: 'crash', fail: 'fail', land: 'land' }

function Director({ event, mode, accent }) {
  const plane = useRef()
  const engines = useRef([])
  const gear = useRef()
  const fx = useRef() // feu / étincelles (additif)
  const smoke = useRef() // fumée / débris
  const flash = useRef()
  const cloudsNear = useRef()
  const cloudsSea = useRef()
  const airport = useRef()
  const speed = useRef(22)
  const st = useRef({ phase: 'cruise', t: 0, fired: {} })
  const shake = useRef(0)

  useEffect(() => {
    if (!event) return
    const phase = PHASE[event.type]
    if (phase) st.current = { phase, t: 0, fired: {} }
  }, [event?.id])

  const wind = () => speed.current
  const engineWorld = (i, out) => {
    const e = engines.current[i]
    if (!e) return out.set(0, 0, 0)
    return e.getWorldPosition(out).add(v2.set(0, 0, 0.4).applyQuaternion(plane.current.quaternion))
  }
  const once = (key, fn) => {
    if (!st.current.fired[key]) {
      st.current.fired[key] = true
      fn()
    }
  }

  useFrame(({ clock, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const time = clock.elapsedTime
    const s = st.current
    s.t += dt
    const p = plane.current
    if (!p) return

    // Pose de base : léger flottement
    const bob = Math.sin(time * 1.3) * 0.12
    let x = Math.sin(time * 0.4) * 0.25,
      y = bob,
      z = 0,
      rx = Math.sin(time * 1.3 + 1) * 0.03,
      ry = 0,
      rz = Math.sin(time * 0.7) * 0.06
    let targetSpeed = 22
    let camTarget = mode === 'hero' ? null : [5.5, 2.1, 8]
    let lookTarget = look

    if (s.phase === 'boost') {
      const k = clamp(s.t / 1.3)
      const e = easeInOut(k)
      rz += e * Math.PI * 2
      y += Math.sin(k * Math.PI) * 1.1
      rx += Math.sin(k * Math.PI) * 0.18
      targetSpeed = 70
      once('burst', () => {
        fx.current.emit({ count: 60, position: p.position, spread: 1.5, randomVel: 6, life: 0.9, size: 0.12, grow: -0.5, color: [3, 2.4, 0.6], color2: [0.2, 1.6, 3], drag: 2 })
      })
      if (k < 1)
        for (const sx of [-2.5, 2.5]) {
          p.localToWorld(v1.set(sx, 0, 0.35))
          fx.current.emit({ count: 2, position: v1, spread: 0.05, randomVel: 0.3, velocity: [0, 0, 6], life: 0.7, size: 0.1, grow: -0.6, color: [0.4, 2.5, 4], color2: [3, 1.5, 0.3] })
        }
      if (s.t > 1.6) st.current = { phase: 'cruise', t: 0, fired: {} }
    }

    if (s.phase === 'crash' || s.phase === 'fail') {
      targetSpeed = 9
      once('hit', () => {
        shake.current = 0.5
        fx.current.emit({ count: 40, position: engineWorld(0, v1), spread: 0.3, randomVel: 3, life: 0.6, size: 0.35, grow: 1.5, color: [6, 3, 0.8], color2: [1.5, 0.2, 0] })
        flash.current.intensity = 25
      })
      if (s.t < 1.7) {
        const k = clamp((s.t - 0.15) / 1.55)
        rz += Math.pow(k, 1.6) * Math.PI * 3
        rx -= k * 1.0
        y -= k * k * 4.2
        x -= k * 2.4
        z -= k * 5
        lookTarget = v2.set(x * 0.5, look.y + y * 0.55, look.z + z * 0.5) // la caméra suit la chute
        // moteur droit en feu + fumée noire
        engineWorld(0, v1)
        fx.current.emit({ count: 3, position: v1, spread: 0.2, randomVel: 0.6, life: 0.45, size: 0.3, grow: 0.5, color: [5, 2.2, 0.4], color2: [1.2, 0.1, 0] })
        smoke.current.emit({ count: 2, position: v1, spread: 0.25, randomVel: 0.4, life: 1.6, size: 0.22, grow: 2.4, color: '#45454d', color2: '#a1a1aa', drag: 0.5 })
        if (k > 0.4) smoke.current.emit({ count: 1, position: engineWorld(1, v2), spread: 0.2, randomVel: 0.3, life: 1.4, size: 0.25, grow: 2.5, color: '#52525b', color2: '#d4d4d8' })
      } else {
        once('boom', () => {
          const at = p.position.clone()
          shake.current = 1.3
          flash.current.position.copy(at)
          flash.current.intensity = 160
          fx.current.emit({ count: 160, position: at, spread: 0.8, randomVel: 7, life: 1.1, size: 0.55, grow: 2.2, color: [8, 4, 1], color2: [1.4, 0.15, 0], drag: 2.5 })
          fx.current.emit({ count: 50, position: at, spread: 0.3, randomVel: 14, life: 0.5, size: 0.12, grow: -0.5, color: [6, 6, 4], drag: 1 })
          smoke.current.emit({ count: 70, position: at, spread: 1.2, randomVel: 3, life: 2.8, size: 0.7, grow: 3, color: '#27272a', color2: '#a1a1aa', drag: 1.2 })
          smoke.current.emit({ count: 35, position: at, spread: 0.6, randomVel: 9, life: 1.8, size: 0.16, grow: 0, color: '#e2e8f0', color2: '#475569', gravity: 9, drag: 0.3 })
        })
        p.visible = false
        if (s.phase === 'crash' && s.t > 2.7) {
          // avion de remplacement qui arrive par l'arrière
          const k = clamp((s.t - 2.7) / 1.3)
          const e = easeOut(k)
          p.visible = true
          z = lerp(16, 0, e)
          y = lerp(3, y, e)
          x = lerp(-3, x, e)
          rz += (1 - e) * 0.6
          targetSpeed = lerp(40, 22, e)
          if (k >= 1) st.current = { phase: 'cruise', t: 0, fired: {} }
        }
        // garder les coordonnées gelées pour la suite
        if (!p.visible) {
          p.position.set(x - 2.4, y - 4.2, -5)
          return finishFrame()
        }
      }
    }

    if (s.phase === 'land') {
      const t = s.t
      // traverse la couche de nuages puis découvre la piste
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
      camTarget = [lerp(5.5, 6.5, kt), lerp(2.1, 0.2, kt), lerp(8, 6.5, kt)]
      lookTarget = v2.set(0, -0.4, -1.5)
    } else if (mode !== 'hero' && s.phase !== 'land') {
      cloudsSea.current.position.y = 0
      cloudsNear.current.position.y = 0
    }

    p.position.set(x, y, z)
    p.rotation.set(rx, ry, rz)
    p.visible = true

    // traînées de condensation en croisière
    if (s.phase === 'cruise' && Math.random() < 0.6)
      for (const i of [0, 1])
        fx.current.emit({ count: 1, position: engineWorld(i, v1), spread: 0.04, randomVel: 0.05, life: 0.8, size: 0.08, grow: 1.5, color: [0.7, 0.75, 0.85], color2: [0.1, 0.1, 0.15] })

    speed.current = lerp(speed.current, targetSpeed, 1 - Math.exp(-dt * 3))
    return finishFrame()

    function finishFrame() {
      // Caméra
      if (mode === 'hero') {
        const a = 0.75 + Math.sin(time * 0.15) * 0.45
        v1.set(Math.sin(a) * 8.5, 1.6 + Math.sin(time * 0.2) * 0.6, Math.cos(a) * 8.5)
      } else {
        v1.set(...camTarget)
        if (window.innerWidth <= 700) v1.multiplyScalar(1.45) // recule la caméra sur mobile
      }
      if (mode === 'hero') camera.position.copy(v1)
      else camera.position.lerp(v1, 1 - Math.exp(-dt * 2.5))
      if (shake.current > 0.001) {
        camera.position.x += (Math.random() - 0.5) * shake.current * 0.5
        camera.position.y += (Math.random() - 0.5) * shake.current * 0.5
        shake.current *= Math.exp(-dt * 3.5)
      }
      camera.lookAt(mode === 'hero' ? v2.set(0, 0, 0) : lookTarget)
      if (mode !== 'hero') {
        // cadre l'avion dans l'espace libre : à droite du panneau (desktop) ou au-dessus (mobile)
        const wide = window.innerWidth > 700
        const right = v1.set(1, 0, 0).applyQuaternion(camera.quaternion)
        const target = v2.copy(lookTarget).addScaledVector(right, wide ? -2.6 : 0)
        target.y -= wide ? 0 : 1.6
        camera.lookAt(target)
      }
      // en mode « hero », décale le cadrage pour placer l'avion à droite du texte
      if (mode === 'hero' && window.innerWidth > 700) camera.translateX(-3.2)
      flash.current.intensity *= Math.exp(-dt * 6)
    }
  })

  return (
    <>
      <Plane ref={plane} engines={engines} gear={gear} accent={accent} />
      <Particles ref={fx} max={900} additive getWind={wind} />
      <Particles ref={smoke} max={900} flat getWind={wind} />
      <pointLight ref={flash} color="#ff8a3d" intensity={0} distance={30} decay={1.5} />
      <Clouds ref={cloudsNear} speed={speed} count={28} area={[70, 0]} y={[-3, 5]} />
      <Clouds ref={cloudsSea} speed={speed} count={70} area={[160, 0]} y={[-9, -7]} sea />
      <Airport ref={airport} speed={speed} />
    </>
  )
}

export default function FlightScene({ event, mode = 'quiz', accent = '#0ea5e9', className }) {
  return (
    <div className={className}>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [5.5, 2.1, 8], fov: 45, near: 0.1, far: 1000 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <fog attach="fog" args={['#f4b48c', 40, 170]} />
        <hemisphereLight args={['#bfdbfe', '#f97316', 0.9]} />
        <directionalLight position={[-20, 12, -30]} intensity={2.4} color="#ffd2a8" />
        <directionalLight position={[10, 6, 10]} intensity={0.6} color="#93c5fd" />
        <SkyDome />
        <Suspense fallback={null}>
          <Director event={event} mode={mode} accent={accent} />
        </Suspense>
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={1} intensity={1.1} radius={0.7} />
          <Vignette offset={0.25} darkness={0.6} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}
