import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Person from '../common/Person.jsx'
import Particles from '../Particles.jsx'
import Plane from '../Plane.jsx'
import { Instances } from '../common/Instances.jsx'
import { useDirector, rigCamera, clamp, easeOut, easeInOut, lerp, bump } from '../common/director.js'

// Scène « tarmac » (métiers : agent·e de piste, placeur / marshaller, bagagiste, sûreté).
//   correct -> le placeur fait signe, un bagage monte dans la soute, voyant vert
//   wrong   -> variante A : le train de chariots se renverse, bagages au sol
//              variante B : le tracteur percute les cônes de sécurité
//   finish  -> repoussage (pushback) de l'avion par le tracteur, salut du placeur

const BAGS = ['#ef4444', '#8b5cf6', '#0ea5e9', '#f59e0b', '#10b981', '#ec4899', '#64748b']
const v = new THREE.Vector3()
const LOADER_FROM = new THREE.Vector3(2.75, 0.62, -2.6)
const LOADER_TO = new THREE.Vector3(0.85, 1.25, -2.6)
const CONES = [
  [2.2, 0, 1.2],
  [3.0, 0, 1.9],
  [-2.6, 0, -1.6],
  [2.8, 0, -4.6],
]

function Wand() {
  return (
    <mesh position={[0, -0.18, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.42, 8]} />
      <meshBasicMaterial color={[4, 1.4, 0.2]} toneMapped={false} />
    </mesh>
  )
}

function Cart({ innerRef, position, bags }) {
  return (
    <group ref={innerRef} position={position}>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.0, 0.08, 1.4]} />
        <meshStandardMaterial color="#475569" metalness={0.5} />
      </mesh>
      {[-0.4, 0.4].map((x) =>
        [-0.55, 0.55].map((z) => (
          <mesh key={x + ':' + z} position={[x, 0.15, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.1, 10]} />
            <meshStandardMaterial color="#111827" />
          </mesh>
        )),
      )}
      {bags.map((c, i) => (
        <mesh key={i} position={[((i % 2) - 0.5) * 0.45, 0.55 + Math.floor(i / 2) * 0.32, ((i % 3) - 1) * 0.42]}>
          <boxGeometry args={[0.4, 0.3, 0.5]} />
          <meshStandardMaterial color={c} roughness={0.5} />
        </mesh>
      ))}
    </group>
  )
}

export default function RampScene({ event, accent = '#38bdf8', tier }) {
  const { st, once, idle } = useDirector(event)
  const shake = useRef(0)
  const fx = useRef()
  const bits = useRef()
  const smoke = useRef()
  const plane = useRef()
  const gear = useRef()
  const engines = useRef([])
  const marshal = useRef()
  const mL = useRef()
  const mR = useRef()
  const loaderGuy = useRef()
  const lgL = useRef()
  const lgR = useRef()
  const tug = useRef()
  const cart1 = useRef()
  const cart2 = useRef()
  const beacon = useRef()
  const holdLight = useRef()
  const bag = useRef()
  const cones = useRef([])
  const coneVel = useRef(CONES.map(() => new THREE.Vector3()))
  const bagIdx = useRef(0)

  useEffect(() => {
    if (gear.current) gear.current.visible = true
  }, [])

  useFrame(({ clock, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const time = clock.elapsedTime
    const s = st.current
    s.t += dt
    const t = s.t
    if (!plane.current) return

    // valeurs par défaut (repos)
    let wave = Math.sin(time * 2.2) * 0.25
    let armsUp = 2.75
    let bagK = 0
    let tugPos = [3.3, 0, 0.4],
      tugRot = 0
    let cartTip = 0
    let planeZ = -3.5
    let beaconOn = false
    let salute = 0
    let lg = -0.3 + Math.sin(time * 1.4) * 0.1
    let camPos = [5.2, 4.2, 9.8]
    let look = [0.9, 1.0, -0.8]

    if (s.phase === 'correct') {
      wave = Math.sin(time * 9) * 0.45 // signes rapides « avancez »
      bagK = easeInOut(clamp((t - 0.2) / 1.1))
      lg = -0.3 - bump(t, 0, 0.5) * 1.4
      once('lift', () => {
        bagIdx.current = (bagIdx.current + 1) % BAGS.length
        bag.current.material.color.set(BAGS[bagIdx.current])
      })
      if (t > 1.3)
        once('in', () => {
          holdLight.current.intensity = 14
          fx.current.emit({ count: 35, position: v.copy(LOADER_TO).add(new THREE.Vector3(0, 0.2, 0)), spread: 0.3, randomVel: 2.6, life: 0.8, size: 0.08, color: [0.4, 3, 1], color2: [3, 2.6, 0.5], drag: 2 })
        })
      if (t > 1.9) idle()
    }

    if (s.phase === 'wrong' || s.phase === 'fail') {
      const both = s.phase === 'fail'
      const cartCrash = both || s.variant < 0.5
      const coneCrash = both || s.variant >= 0.5
      beaconOn = t < 2.4
      wave = 0
      armsUp = lerp(2.75, 0.3, bump(t, 0.1, 2.3) ** 0.4) // le placeur baisse les bras
      lg = -1.6 * bump(t, 0.3, 2.2) // se protège
      // le tracteur avance trop vite et braque
      const k = clamp(t / 0.7)
      const back = clamp((t - 1.8) / 0.6)
      tugPos = [3.3 - easeOut(k) * 0.8 * (1 - back), 0, 0.4 - easeOut(k) * 2.2 * (1 - back)]
      tugRot = (cartCrash ? 0.7 : 0.25) * easeOut(k) * (1 - back)
      if (cartCrash) {
        cartTip = easeOut(clamp((t - 0.35) / 0.35)) * (1 - back)
        if (t > 0.5)
          once('spill', () => {
            shake.current = 0.6
            cart2.current.getWorldPosition(v)
            v.y += 0.6
            bits.current.emit({ count: tier === 'low' ? 10 : 16, position: v, spread: 0.5, velocity: [-2.2, 2.6, 0.5], randomVel: 2.2, life: 2.4, size: 0.42, grow: 0, colors: BAGS, gravity: 9, drag: 0.3, floor: 0.12 })
            smoke.current.emit({ count: 14, position: v.setY(0.1), spread: 0.8, randomVel: 1, life: 1.4, size: 0.3, grow: 2, color: '#9ca3af', color2: '#e5e7eb' })
          })
      }
      if (coneCrash && t > 0.45)
        once('cones', () => {
          shake.current = Math.max(shake.current, 0.5)
          ;[0, 1].forEach((i) => coneVel.current[i].set(-1.5 - Math.random() * 2, 3 + Math.random() * 2, -2 - Math.random() * 2))
          fx.current.emit({ count: 25, position: v.set(2.6, 0.4, 1.4), spread: 0.4, randomVel: 3, life: 0.5, size: 0.08, color: [4, 2, 0.4], drag: 2 })
        })
      if (s.phase === 'wrong' && t > 2.6) idle()
    }

    if (s.phase === 'finish') {
      beaconOn = true
      wave = 0
      armsUp = 0.2
      salute = clamp(t / 0.4)
      // le tracteur se place au nez puis repousse l'avion
      const kA = easeInOut(clamp(t / 1.3))
      const kP = easeInOut(clamp((t - 1.4) / 3.4))
      tugPos = [lerp(3.3, 0, kA), 0, lerp(0.4, 0.7, kA) - kP * 7]
      tugRot = lerp(0, Math.PI / 2, kA)
      planeZ = -3.5 - kP * 7
      if (t > 1.6 && Math.random() < 0.5)
        for (const i of [0, 1]) {
          const e = engines.current[i]
          if (e) smoke.current.emit({ count: 1, position: e.getWorldPosition(v).add(new THREE.Vector3(0, 0, -0.9)), spread: 0.2, velocity: [0, 0.3, -2.5], randomVel: 0.3, life: 0.9, size: 0.2, grow: 2, color: '#cbd5e1', color2: '#f8fafc' })
        }
      camPos = [lerp(5.2, 6.5, kP), lerp(4.2, 4.8, kP), lerp(9.8, 7.5, kP)]
      look = [0, 1, lerp(-1.5, -6, kP)]
    }

    // application
    plane.current.position.z = planeZ
    mL.current.rotation.z = -(armsUp + wave)
    mR.current.rotation.z = armsUp - wave
    if (salute) {
      mR.current.rotation.z = lerp(armsUp, 0.4, salute)
      mR.current.rotation.x = -2.6 * salute
    } else mR.current.rotation.x = 0
    lgL.current.rotation.x = lg
    lgR.current.rotation.x = lg
    tug.current.position.set(...tugPos)
    tug.current.rotation.y = tugRot
    tug.current.position.y = Math.sin(time * 30) * 0.005
    cart2.current.rotation.z = cartTip * 1.45
    cart2.current.position.y = cartTip * 0.3
    beacon.current.color.setRGB(...(beaconOn && Math.sin(time * 14) > 0 ? [5, 1.5, 0.1] : [0.5, 0.2, 0.05]))
    holdLight.current.intensity *= Math.exp(-dt * 4)
    if (bagK > 0 && bagK < 1) {
      bag.current.position.lerpVectors(LOADER_FROM, LOADER_TO, bagK)
      bag.current.visible = true
    } else {
      bag.current.position.copy(LOADER_FROM)
      bag.current.visible = s.phase !== 'correct' || bagK === 0
    }
    // cônes : petite physique balistique puis retour en place
    cones.current.forEach((c, i) => {
      if (!c) return
      const vel = coneVel.current[i]
      if (vel.lengthSq() > 0.001 || c.position.y > 0.001) {
        vel.y -= 9 * dt
        c.position.addScaledVector(vel, dt)
        c.rotation.x += dt * 8
        if (c.position.y < 0) {
          c.position.y = 0
          vel.set(0, 0, 0)
          c.rotation.x = Math.PI / 2
        }
      } else if (s.phase === 'idle') {
        c.position.lerp(v.set(...CONES[i]), dt * 3)
        c.rotation.x = lerp(c.rotation.x, 0, dt * 3)
      }
    })

    rigCamera(camera, { pos: camPos, look, dt, shake, frame: 0.27 })
  })

  return (
    <>
      <color attach="background" args={['#9cc7ec']} />
      <fog attach="fog" args={['#c7dcf0', 25, 90]} />
      <hemisphereLight args={['#e0f2fe', '#64748b', 1.1]} />
      <directionalLight position={[-8, 12, 6]} intensity={2} color="#fff1dc" />
      <pointLight ref={holdLight} position={[0.6, 1.6, -2.6]} color="#22c55e" intensity={0} distance={6} />

      {/* tarmac + marquages */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[140, 140]} />
        <meshStandardMaterial color="#565d68" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -6]}>
        <planeGeometry args={[0.18, 30]} />
        <meshBasicMaterial color="#facc15" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0.4]}>
        <planeGeometry args={[2.4, 0.18]} />
        <meshBasicMaterial color="#f8fafc" />
      </mesh>
      <Instances count={14} at={(i) => [-6.5, 0.011, 4 - i * 2.2]} rot={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.15, 1.1]} />
        <meshBasicMaterial color="#ef4444" />
      </Instances>
      {/* terminal au fond */}
      <mesh position={[-4, 4, -26]}>
        <boxGeometry args={[40, 8, 6]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[-4, 4.5, -22.9]}>
        <boxGeometry args={[38, 4, 0.1]} />
        <meshStandardMaterial color="#7dd3fc" metalness={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[14, 10, -30]}>
        <cylinderGeometry args={[1, 1.4, 20, 12]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[14, 21, -30]}>
        <cylinderGeometry args={[3.2, 2.2, 3, 12]} />
        <meshStandardMaterial color="#1e3a8a" metalness={0.6} roughness={0.2} />
      </mesh>

      {/* avion au poste, nez vers la caméra */}
      <group ref={plane} position={[0, 1.18, -3.5]} rotation={[0, Math.PI, 0]} scale={1.6}>
        <Plane accent={accent} gear={gear} engines={engines} />
      </group>

      {/* tapis élévateur (belt loader) */}
      <mesh position={[1.8, 0.82, -2.6]} rotation={[0, 0, -0.32]}>
        <boxGeometry args={[2.2, 0.12, 0.6]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[2.6, 0.3, -2.6]}>
        <boxGeometry args={[1.2, 0.5, 0.9]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <mesh ref={bag} position={LOADER_FROM.toArray()}>
        <boxGeometry args={[0.36, 0.26, 0.45]} />
        <meshStandardMaterial color={BAGS[0]} />
      </mesh>

      {/* tracteur + chariots */}
      <group ref={tug} position={[3.3, 0, 0.4]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[1.1, 0.55, 1.8]} />
          <meshStandardMaterial color="#facc15" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.95, 0.35]}>
          <boxGeometry args={[0.9, 0.5, 0.7]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.2} />
        </mesh>
        <mesh position={[0, 1.25, 0.35]}>
          <sphereGeometry args={[0.09, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial ref={beacon} color={[0.5, 0.2, 0.05]} toneMapped={false} />
        </mesh>
        {[-0.5, 0.5].map((x) =>
          [-0.6, 0.6].map((z) => (
            <mesh key={x + ':' + z} position={[x, 0.2, z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.2, 0.2, 0.15, 12]} />
              <meshStandardMaterial color="#111827" />
            </mesh>
          )),
        )}
        <Cart innerRef={cart1} position={[0, 0, 1.9]} bags={['#ef4444', '#0ea5e9', '#f59e0b', '#10b981']} />
        <Cart innerRef={cart2} position={[0, 0, 3.6]} bags={['#8b5cf6', '#ec4899', '#64748b', '#f59e0b', '#22c55e']} />
      </group>

      {/* cônes */}
      {CONES.map((p, i) => (
        <group key={i} ref={(el) => (cones.current[i] = el)} position={p}>
          <mesh position={[0, 0.25, 0]}>
            <coneGeometry args={[0.16, 0.5, 10]} />
            <meshStandardMaterial color="#f97316" />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.07, 10]} />
            <meshBasicMaterial color={[1.5, 1.5, 1.5]} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* personnel de piste */}
      <Person ref={marshal} position={[0, 0, 2.7]} rotation={[0, Math.PI, 0]} vest hat="cap" outfit="#1e293b" skin="#8d5524" armL={mL} armR={mR} hold={<Wand />} holdBoth />
      <Person ref={loaderGuy} position={[3.3, 0, -1.7]} rotation={[0, -2.4, 0]} vest outfit="#1e293b" skin="#f1c7a3" hair="#b45309" armL={lgL} armR={lgR} />

      <Particles ref={fx} max={200} additive />
      <Particles ref={bits} max={60} geometry="box" />
      <Particles ref={smoke} max={tier === 'low' ? 150 : 300} flat />
    </>
  )
}
