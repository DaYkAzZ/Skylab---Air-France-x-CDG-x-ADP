import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Person from '../common/Person.jsx'
import Particles from '../Particles.jsx'
import { Instances } from '../common/Instances.jsx'
import { useDirector, rigCamera, clamp, easeOut, easeInOut, lerp, bump } from '../common/director.js'

// Scène « cabine » (métier : PNC / hôtesse · steward).
//   correct -> le PNC sert une boisson, le chariot avance d'un rang, passagers ravis
//   wrong   -> turbulences : la cabine tremble, masques à oxygène, un coffre s'ouvre
//   finish  -> atterrissage vu de la cabine, applaudissements

const ROWS = 14
const SEAT_X = [-1.6, -1.1, -0.6, 0.6, 1.1, 1.6]
const rowZ = (r) => 0.6 - r * 0.95
const SKINS = ['#f1c7a3', '#e8b48a', '#c68863', '#8d5524', '#5c3a21', '#f5d0b0']
const o = new THREE.Object3D()
const col = new THREE.Color()
const v = new THREE.Vector3()

export default function CabinScene({ event, accent = '#38bdf8', tier }) {
  const { st, once, idle } = useDirector(event)
  const shake = useRef(0)
  const cabin = useRef()
  const heads = useRef()
  const masks = useRef()
  const windowsMat = useRef()
  const lightsMat = useRef()
  const hemi = useRef()
  const pnc = useRef()
  const pncL = useRef()
  const pncR = useRef()
  const trolley = useRef()
  const binDoor = useRef()
  const fallingBag = useRef()
  const fx = useRef()
  const bits = useRef()
  const row = useRef(0)
  const bagVel = useRef(0)

  const seats = useMemo(() => {
    const list = []
    for (let r = 0; r < ROWS; r++) for (const x of SEAT_X) list.push([x, r])
    return list
  }, [])
  // ~80 % des sièges occupés
  const pax = useMemo(() => seats.filter((_, i) => (i * 7919) % 10 < 8), [seats])
  const maskSpots = useMemo(() => {
    const l = []
    for (let r = 0; r < 8; r++) for (const x of [-1.1, 1.1]) l.push([x, r])
    return l
  }, [])

  useLayoutEffect(() => {
    pax.forEach((p, i) => heads.current.setColorAt(i, col.set(SKINS[i % SKINS.length])))
    heads.current.instanceColor.needsUpdate = true
  }, [pax])

  useFrame(({ clock, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const time = clock.elapsedTime
    const s = st.current
    s.t += dt
    const t = s.t
    if (!cabin.current) return

    let roll = Math.sin(time * 0.6) * 0.004
    let pitch = 0
    let jitter = 0
    let happy = 0 // rebond des têtes
    let maskDrop = 0
    let door = 0
    let lightsRed = 0
    let lightsDim = 0
    let serve = 0
    let pncUp = 0
    let clap = 0
    let trolleyTarget = row.current
    const sky = [0.55, 0.85, 1.25]
    let win = sky
    let camPos = [0.15, 1.75, 3.6]
    let look = [0, 1.15, -8]

    if (s.phase === 'correct') {
      serve = bump(t, 0, 0.8)
      happy = bump(t, 0.2, 1.4)
      once('serve', () => {
        pnc.current.getWorldPosition(v)
        fx.current.emit({ count: 30, position: v.add(new THREE.Vector3(0.4, 1.3, 0.6)), spread: 0.2, randomVel: 2.2, life: 0.8, size: 0.06, color: [0.4, 3, 1], color2: [3, 2.6, 0.5], drag: 2 })
        row.current = (row.current + 1) % 6
      })
      if (t > 1.6) idle()
    }

    if (s.phase === 'wrong' || s.phase === 'fail') {
      const big = s.phase === 'fail' ? 1.6 : 1
      const decay = Math.max(0, 1 - t / 2.4)
      roll = Math.sin(t * 13) * 0.05 * decay * big
      jitter = Math.sin(t * 31) * 0.06 * decay * big
      once('bump', () => {
        shake.current = 0.5 * big
        bagVel.current = 0
        fallingBag.current.position.set(1.15, 2.2, rowZ(2))
        fallingBag.current.visible = true
      })
      maskDrop = t < 2.3 ? easeOut(clamp(t / 0.35)) : 1 - clamp((t - 2.3) / 0.4)
      door = t < 2.1 ? easeOut(clamp((t - 0.15) / 0.25)) : 1 - clamp((t - 2.1) / 0.3)
      lightsRed = t < 2.3 ? 1 : 0
      lightsDim = s.phase === 'fail' ? 0.7 : 0
      pncUp = bump(t, 0, 2.3) ** 0.4
      if (t > 0.3)
        once('spill', () =>
          bits.current.emit({ count: 14, position: v.set(-0.4, 1.0, -1.4), spread: 0.3, velocity: [0, 1.6, 0.4], randomVel: 1.6, life: 1.6, size: 0.12, grow: 0, colors: ['#93c5fd', '#fde68a', '#f8fafc'], gravity: 9, drag: 0.4, floor: 0.02 }),
        )
      if (s.phase === 'wrong' && t > 2.8) {
        fallingBag.current.visible = false
        idle()
      }
    }

    if (s.phase === 'finish') {
      // approche (nez haut), toucher, freinage, applaudissements
      const touch = 2.2
      pitch = t < touch ? lerp(0, 0.06, easeInOut(clamp(t / 1.6))) : lerp(0.06, 0, clamp((t - touch) / 0.6))
      if (t > touch)
        once('touch', () => {
          shake.current = 0.5
        })
      jitter = t > touch && t < touch + 1.5 ? Math.sin(t * 40) * 0.012 : 0
      const kg = clamp((t - 0.5) / 1.6)
      win = [lerp(sky[0], 0.45, kg), lerp(sky[1], 0.6, kg), lerp(sky[2], 0.42, kg)]
      clap = t > touch + 0.6 ? 1 : 0
      happy = clap
      pncUp = t > touch + 0.6 ? 1 : 0
      if (clap && Math.random() < 0.5)
        fx.current.emit({ count: 2, position: v.set((Math.random() - 0.5) * 3, 1.6, rowZ((Math.random() * 10) | 0)), spread: 0.3, velocity: [0, 1.2, 0], randomVel: 0.6, life: 0.9, size: 0.07, color: [3, 2.4, 0.6], color2: [0.4, 1.6, 3], drag: 1 })
    }

    // cabine
    cabin.current.rotation.z = roll
    cabin.current.rotation.x = pitch
    cabin.current.position.y = jitter

    // têtes des passagers
    const hm = heads.current
    pax.forEach(([x, r], i) => {
      const near = Math.abs(r - trolleyTarget) < 2 ? 1 : 0.35
      const b = happy * near * Math.abs(Math.sin(time * (clap ? 12 : 8) + i)) * 0.08
      o.position.set(x, 1.27 + b + Math.sin(time * 0.8 + i) * 0.005, rowZ(r) - 0.05)
      o.scale.setScalar(1)
      o.rotation.set(0, 0, 0)
      o.updateMatrix()
      hm.setMatrixAt(i, o.matrix)
    })
    hm.instanceMatrix.needsUpdate = true

    // masques à oxygène
    const mm = masks.current
    maskSpots.forEach(([x, r], i) => {
      const swing = Math.sin(time * 5 + i) * 0.08 * maskDrop
      o.position.set(x + swing, lerp(2.2, 1.72, maskDrop), rowZ(r))
      o.scale.setScalar(maskDrop > 0.01 ? 1 : 0)
      o.rotation.set(Math.PI, 0, swing)
      o.updateMatrix()
      mm.setMatrixAt(i, o.matrix)
    })
    mm.instanceMatrix.needsUpdate = true

    // coffre à bagages et sac qui tombe
    binDoor.current.rotation.z = -door * 1.2
    if (fallingBag.current.visible) {
      bagVel.current -= 9 * dt
      fallingBag.current.position.y = Math.max(0.15, fallingBag.current.position.y + bagVel.current * dt)
      fallingBag.current.position.x = lerp(fallingBag.current.position.x, 0.35, dt * 2)
      fallingBag.current.rotation.z += fallingBag.current.position.y > 0.16 ? dt * 5 : 0
    }

    // éclairage
    const flick = lightsRed && Math.sin(time * 20) > 0.3
    lightsMat.current.color.setRGB(...(flick ? [3, 0.4, 0.3] : lightsDim ? [0.4, 0.4, 0.5] : [1.6, 1.5, 1.3]))
    hemi.current.intensity = lerp(hemi.current.intensity, lightsDim ? 0.35 : 1.15, dt * 4)
    windowsMat.current.color.setRGB(...win)

    // PNC + chariot
    const tz = rowZ(row.current) + 0.2
    trolley.current.position.z = lerp(trolley.current.position.z, tz, dt * 2)
    pnc.current.position.z = trolley.current.position.z - 0.75
    pncR.current.rotation.x = -serve * 1.4 - pncUp * 2.6
    pncL.current.rotation.x = -pncUp * 2.6 * (s.phase === 'finish' ? Math.abs(Math.sin(time * 6)) : 1)
    pncR.current.rotation.z = s.phase === 'finish' ? Math.sin(time * 8) * 0.3 : 0

    rigCamera(camera, { pos: camPos, look, dt, shake, frame: 0.14, pull: 1 })
  })

  return (
    <>
      <color attach="background" args={['#0b1220']} />
      <hemisphereLight ref={hemi} args={['#fff7ed', '#475569', 1.15]} />
      <pointLight position={[0, 2.6, -2]} intensity={6} distance={10} color="#fff1e0" />
      <pointLight position={[0, 2.6, -8]} intensity={6} distance={10} color="#fff1e0" />

      <group ref={cabin}>
        {/* coque */}
        <mesh position={[0, 1.3, -6]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[2.3, 2.3, 22, 28, 1, true]} />
          <meshStandardMaterial color="#eef2f7" side={THREE.BackSide} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.3, -17]}>
          <circleGeometry args={[2.3, 28]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        {/* plancher + allée */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]}>
          <planeGeometry args={[4.2, 22]} />
          <meshStandardMaterial color="#334155" roughness={0.9} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -6]}>
          <planeGeometry args={[0.7, 22]} />
          <meshStandardMaterial color={accent} roughness={0.9} />
        </mesh>
        {/* sièges */}
        <Instances count={seats.length} at={(i) => [seats[i][0], 0.45, rowZ(seats[i][1])]}>
          <boxGeometry args={[0.46, 0.14, 0.46]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.8} />
        </Instances>
        <Instances count={seats.length} at={(i) => [seats[i][0], 0.95, rowZ(seats[i][1]) - 0.25]}>
          <boxGeometry args={[0.46, 0.95, 0.1]} />
          <meshStandardMaterial color="#1d4ed8" roughness={0.8} />
        </Instances>
        <Instances count={seats.length} at={(i) => [seats[i][0], 1.36, rowZ(seats[i][1]) - 0.24]}>
          <boxGeometry args={[0.4, 0.12, 0.12]} />
          <meshStandardMaterial color="#e2e8f0" />
        </Instances>
        {/* têtes des passagers (instanciées, colorées) */}
        <instancedMesh ref={heads} args={[undefined, undefined, pax.length]} frustumCulled={false}>
          <sphereGeometry args={[0.14, 12, 10]} />
          <meshStandardMaterial roughness={0.6} />
        </instancedMesh>
        {/* coffres à bagages */}
        {[-1, 1].map((sx) => (
          <mesh key={sx} position={[1.5 * sx, 2.35, -6]}>
            <boxGeometry args={[0.9, 0.55, 20]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.4} />
          </mesh>
        ))}
        <group ref={binDoor} position={[1.05, 2.62, rowZ(2)]}>
          <mesh position={[0, -0.27, 0]}>
            <boxGeometry args={[0.04, 0.55, 0.9]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        </group>
        <mesh ref={fallingBag} visible={false}>
          <boxGeometry args={[0.45, 0.3, 0.35]} />
          <meshStandardMaterial color="#b91c1c" />
        </mesh>
        {/* hublots */}
        <Instances count={ROWS * 2} at={(i) => [(i % 2 ? 1 : -1) * 2.22, 1.45, rowZ(i >> 1)]} rot={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.32, 0.42]} />
          <meshBasicMaterial ref={windowsMat} color={[0.55, 0.85, 1.25]} toneMapped={false} side={THREE.DoubleSide} />
        </Instances>
        {/* rampes lumineuses */}
        {[-0.7, 0.7].map((x) => (
          <mesh key={x} position={[x, 3.05, -6]}>
            <boxGeometry args={[0.08, 0.03, 20]} />
            <meshBasicMaterial ref={x < 0 ? lightsMat : undefined} color={[1.6, 1.5, 1.3]} toneMapped={false} />
          </mesh>
        ))}
        {/* masques à oxygène */}
        <instancedMesh ref={masks} args={[undefined, undefined, 16]} frustumCulled={false}>
          <coneGeometry args={[0.08, 0.12, 10]} />
          <meshStandardMaterial color="#facc15" emissive="#854d0e" />
        </instancedMesh>

        {/* chariot + PNC */}
        <group ref={trolley} position={[0, 0, rowZ(0) + 0.2]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[0.42, 1.0, 0.75]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.75, 0.376]}>
            <boxGeometry args={[0.42, 0.08, 0.01]} />
            <meshStandardMaterial color="#ef4444" />
          </mesh>
        </group>
        <Person ref={pnc} position={[0, 0, rowZ(0) - 0.55]} outfit="#0f2a5c" scarf="#ef4444" hat="bun" hair="#7c2d12" skin="#f1c7a3" armL={pncL} armR={pncR} />
      </group>

      <Particles ref={fx} max={tier === 'low' ? 120 : 220} additive />
      <Particles ref={bits} max={40} geometry="box" />
    </>
  )
}
