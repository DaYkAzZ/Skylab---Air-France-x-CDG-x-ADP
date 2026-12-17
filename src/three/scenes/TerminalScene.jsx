import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import Person from '../common/Person.jsx'
import Particles from '../Particles.jsx'
import Plane from '../Plane.jsx'
import { Instances } from '../common/Instances.jsx'
import { useDirector, rigCamera, clamp, easeOut, easeInOut, lerp, bump } from '../common/director.js'

// Scène « terminal / comptoir d'enregistrement » (métier : agent·e d'escale).
//   correct -> l'agent tamponne, étiquette verte, la valise part sur le tapis
//   wrong   -> la valise s'ouvre, les vêtements volent, alarme rouge, l'agent se prend la tête
//   finish  -> panneau « BOARDING », le passager part vers sa porte, confettis

const SUITCASE_COLORS = ['#ef4444', '#8b5cf6', '#0ea5e9', '#f59e0b', '#10b981', '#ec4899']
const CLOTHES = ['#f43f5e', '#3b82f6', '#facc15', '#22c55e', '#f8fafc', '#a855f7', '#fb923c']
const BELT = [1.3, 0.51] // x, y du dessus du tapis
const v = new THREE.Vector3()

function useBoard(dest) {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 360
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    const draw = (status) => {
      const g = canvas.getContext('2d')
      g.fillStyle = '#0b1220'
      g.fillRect(0, 0, 1024, 360)
      g.font = 'bold 54px monospace'
      g.fillStyle = '#fbbf24'
      g.fillText('DEPARTURES  ✈', 40, 72)
      const rows = [
        [dest, '09:15', 'K42', status],
        ['LHR', '09:40', 'L12', 'ON TIME'],
        ['NRT', '10:05', 'M31', 'ON TIME'],
      ]
      g.font = 'bold 46px monospace'
      rows.forEach((r, i) => {
        const y = 150 + i * 80
        g.fillStyle = '#e2e8f0'
        g.fillText(r[0], 40, y)
        g.fillText(r[1], 230, y)
        g.fillText(r[2], 450, y)
        g.fillStyle = r[3] === 'ON TIME' ? '#4ade80' : r[3] === 'BOARDING' ? '#38bdf8' : '#fbbf24'
        g.fillText(r[3], 640, y)
      })
      tex.needsUpdate = true
    }
    draw('CHECK-IN')
    return { tex, draw }
  }, [dest])
}

function Suitcase({ innerRef, lidRef, tagRef, color }) {
  return (
    <group ref={innerRef}>
      <mesh position={[0, 0.07, 0]}>
        <boxGeometry args={[0.42, 0.14, 0.62]} />
        <meshStandardMaterial color={color} roughness={0.4} />
      </mesh>
      {/* couvercle : pivot sur le bord arrière */}
      <group ref={lidRef} position={[0, 0.14, -0.31]}>
        <mesh position={[0, 0.06, 0.31]}>
          <boxGeometry args={[0.42, 0.12, 0.62]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.14, 0.31]}>
          <boxGeometry args={[0.16, 0.04, 0.04]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>
      <mesh ref={tagRef} position={[0.22, 0.2, 0.1]} visible={false}>
        <boxGeometry args={[0.02, 0.12, 0.2]} />
        <meshBasicMaterial color={[0.3, 2.4, 0.8]} toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function TerminalScene({ event, accent = '#38bdf8', dest = 'JFK', tier, variant = 'checkin' }) {
  const security = variant === 'security'
  const { st, once, idle } = useDirector(event)
  const shake = useRef(0)
  const fx = useRef()
  const bits = useRef()
  const bag = useRef()
  const lid = useRef()
  const tag = useRef()
  const belt = useRef()
  const agent = useRef()
  const agentArmR = useRef()
  const agentArmL = useRef()
  const pax = useRef()
  const queue = useRef([])
  const alarm = useRef()
  const alarmLight = useRef()
  const screen = useRef()
  const outside = useRef()
  const bagColor = useRef(0)
  const { tex, draw } = useBoard(dest)

  const newBag = () => {
    bagColor.current = (bagColor.current + 1) % SUITCASE_COLORS.length
    bag.current.children[0].material.color.set(SUITCASE_COLORS[bagColor.current])
    lid.current.children[0].material.color.set(SUITCASE_COLORS[bagColor.current])
    tag.current.visible = false
  }

  useFrame(({ clock, camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const time = clock.elapsedTime
    const s = st.current
    s.t += dt
    const t = s.t
    const b = bag.current
    if (!b) return

    // poses par défaut
    let bagZ = 0.1,
      bagY = BELT[1],
      lidRot = 0,
      beltSpeed = 0,
      armR = -0.15 + Math.sin(time * 1.2) * 0.05,
      armRz = 0,
      armL = -0.15,
      paxY = 0,
      alarmOn = false
    let camPos = [4.4, 3.3, 5.6]
    let look = [0.5, 0.85, -0.9]

    if (s.phase === 'correct') {
      armR = -0.15 - bump(t, 0, 0.45) * 1.3 // coup de tampon
      once('tag', () => {
        tag.current.visible = true
        fx.current.emit({ count: 30, position: b.getWorldPosition(v).add(new THREE.Vector3(0.2, 0.3, 0)), spread: 0.2, randomVel: 2.5, life: 0.7, size: 0.06, color: [0.4, 3, 1], color2: [3, 2.6, 0.5], drag: 2 })
        screen.current.color.setRGB(0.3, 3, 0.9)
      })
      const k = easeInOut(clamp((t - 0.45) / 1.1))
      bagZ = lerp(0.1, -3.6, k)
      beltSpeed = k > 0 && k < 1 ? 3 : 0
      paxY = bump(t, 0.3, 0.7) * 0.25
      if (t > 1.55) {
        // nouvelle valise qui tombe sur la balance
        once('swap', newBag)
        const kd = clamp((t - 1.55) / 0.45)
        bagZ = 0.1
        bagY = BELT[1] + (1 - easeOut(kd)) * 1.2 + bump(kd, 0.75, 1) * 0.08
      }
      if (t > 2.1) {
        screen.current.color.setRGB(0.3, 1.2, 2.5)
        idle()
      }
    }

    if (s.phase === 'wrong' || s.phase === 'fail') {
      const big = s.phase === 'fail'
      bagY = BELT[1] + bump(t, 0, 0.35) * 0.35
      lidRot = t < 1.9 ? -1.9 * easeOut(clamp(t / 0.25)) : lerp(-1.9, 0, clamp((t - 1.9) / 0.4))
      alarmOn = t < 2.2
      armR = -2.5 * bump(t, 0.2, 2.2) ** 0.3 // la main sur le front
      armRz = 0.35 * bump(t, 0.2, 2.2)
      armL = -0.15 - 0.8 * bump(t, 0.25, 2.1)
      once('burst', () => {
        shake.current = big ? 0.8 : 0.45
        b.getWorldPosition(v)
        v.y += 0.2
        bits.current.emit({ count: big ? 70 : 40, position: v, spread: 0.2, velocity: [0, 3.4, 0.6], randomVel: 3.2, life: 2.6, size: 0.22, grow: 0, colors: CLOTHES, gravity: 9, drag: 0.4, floor: 0.03 })
        fx.current.emit({ count: 20, position: v, spread: 0.3, randomVel: 2, life: 0.5, size: 0.15, color: [3, 0.5, 0.3], drag: 2 })
        screen.current.color.setRGB(3, 0.3, 0.3)
      })
      if (big && t > 0.9) once('burst2', () => bits.current.emit({ count: 40, position: v.set(0.2, 1.2, 0.3), spread: 0.4, velocity: [0, 2, 1], randomVel: 3, life: 2.4, size: 0.2, grow: 0, colors: CLOTHES, gravity: 9, drag: 0.4, floor: 0.03 }))
      if (t > 2.4 && s.phase === 'wrong') {
        screen.current.color.setRGB(0.3, 1.2, 2.5)
        idle()
      }
    }

    if (s.phase === 'finish') {
      once('board', () => draw('BOARDING'))
      // confettis depuis le plafond
      if (t < 3 && Math.random() < 0.7)
        bits.current.emit({ count: 3, position: v.set((Math.random() - 0.5) * 6, 4.5, (Math.random() - 0.5) * 3), spread: 0.5, velocity: [0, -1, 0], randomVel: 0.8, life: 3.5, size: 0.09, grow: 0, colors: CLOTHES, gravity: 1.2, drag: 1.5, floor: 0.02 })
      armR = -0.15 - (t < 4 ? 2.6 + Math.sin(t * 10) * 0.25 : 0) // grand signe de la main
      armRz = t < 4 ? -0.3 : 0
      // le passager part vers la porte d'embarquement
      const kw = clamp((t - 0.6) / 3.5)
      if (pax.current) {
        pax.current.rotation.y = lerp(Math.PI, -Math.PI / 2, clamp((t - 0.3) / 0.5))
        pax.current.position.x = lerp(0.4, -6, kw)
        paxY = Math.abs(Math.sin(t * 9)) * 0.06 * (kw > 0 && kw < 1 ? 1 : 0)
      }
      queue.current.forEach((q, i) => q && (q.position.z = lerp(2.4 + i, 1.2 + i, easeInOut(clamp((t - 1.5) / 1.5)))))
      camPos = [lerp(4.4, 3.2, clamp(t / 5)), lerp(3.3, 2.8, clamp(t / 5)), lerp(5.6, 6.4, clamp(t / 5))]
    }

    // application
    b.position.set(BELT[0], bagY, bagZ)
    b.visible = bagZ > -3.25
    lid.current.rotation.x = lidRot
    if (belt.current && beltSpeed) belt.current.position.z = ((belt.current.position.z - beltSpeed * dt) % 0.3 + 0.3) % 0.3 - 0.3
    agentArmR.current.rotation.x = armR
    agentArmR.current.rotation.z = armRz
    agentArmL.current.rotation.x = armL
    if (pax.current) pax.current.position.y = paxY
    queue.current.forEach((q, i) => q && (q.position.y = Math.abs(Math.sin(time * 1.5 + i)) * 0.015))
    alarm.current.color.setRGB(...(alarmOn && Math.sin(time * 18) > 0 ? [5, 0.3, 0.2] : [0.4, 0.05, 0.05]))
    alarmLight.current.intensity = alarmOn ? (Math.sin(time * 18) > 0 ? 12 : 2) : 0
    screen.current.color.lerp(new THREE.Color(0.3, 1.2, 2.5), dt * 0.5)

    // un avion décolle de temps en temps derrière la baie vitrée
    const cyc = (time % 9) / 9
    outside.current.position.set(lerp(-20, 22, cyc), 0.6 + Math.max(0, cyc - 0.45) * 14, -14)
    outside.current.rotation.set(Math.max(0, cyc - 0.45) * 0.6, -Math.PI / 2, 0, 'YXZ')

    rigCamera(camera, { pos: camPos, look, dt, shake, frame: 0.2 })
  })

  return (
    <>
      <color attach="background" args={['#a8d8ff']} />
      <fog attach="fog" args={['#a8d8ff', 18, 60]} />
      <hemisphereLight args={['#ffffff', '#94a3b8', 1.3]} />
      <directionalLight position={[6, 10, 6]} intensity={1.6} color="#fff4e0" />
      <pointLight ref={alarmLight} position={[-1.05, 1.6, 0.2]} color="#ff2d2d" intensity={0} distance={8} />

      {/* sol + extérieur */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color="#dfe7f0" roughness={0.25} metalness={0.15} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, -25]}>
        <planeGeometry args={[120, 40]} />
        <meshStandardMaterial color="#6b7f5a" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14]}>
        <planeGeometry args={[80, 4]} />
        <meshStandardMaterial color="#3a3f47" />
      </mesh>

      {/* mur vitré */}
      <mesh position={[0, 0.6, -3.3]}>
        <boxGeometry args={[30, 1.2, 0.2]} />
        <meshStandardMaterial color="#e5ebf2" />
      </mesh>
      <mesh position={[0, 5.2, -3.3]}>
        <boxGeometry args={[30, 1.6, 0.2]} />
        <meshStandardMaterial color="#e5ebf2" />
      </mesh>
      <Instances count={12} at={(i) => [-13.5 + i * 2.5, 2.8, -3.3]}>
        <boxGeometry args={[0.12, 3.4, 0.16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.3} />
      </Instances>
      <group ref={outside} scale={0.6}>
        <Plane accent={accent} />
      </group>

      {/* tableau des départs */}
      <group position={[-3.2, 3.5, -2.2]}>
        <mesh>
          <boxGeometry args={[3.3, 1.25, 0.12]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0, 0, 0.065]}>
          <planeGeometry args={[3.15, 1.1]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>

      {/* comptoir */}
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[2.2, 1.04, 0.7]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.62, 0.355]}>
        <boxGeometry args={[2.2, 0.16, 0.01]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      <mesh position={[0, 1.07, 0]}>
        <boxGeometry args={[2.3, 0.05, 0.8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.3} />
      </mesh>
      <group position={[-0.4, 1.28, -0.1]} rotation={[0, 0.2, 0]}>
        <mesh>
          <boxGeometry args={[0.5, 0.34, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 0, 0.021]}>
          <planeGeometry args={[0.44, 0.28]} />
          <meshBasicMaterial ref={screen} color={[0.3, 1.2, 2.5]} toneMapped={false} />
        </mesh>
      </group>
      {/* gyrophare */}
      <mesh position={[-1.05, 1.15, 0.2]}>
        <cylinderGeometry args={[0.03, 0.03, 0.1]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      <mesh position={[-1.05, 1.25, 0.2]}>
        <sphereGeometry args={[0.08, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial ref={alarm} color={[0.4, 0.05, 0.05]} toneMapped={false} />
      </mesh>

      {/* tapis bagages */}
      <mesh position={[BELT[0], 0.24, -1.55]}>
        <boxGeometry args={[0.8, 0.48, 3.7]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[BELT[0], 0.495, -1.55]}>
        <boxGeometry args={[0.66, 0.02, 3.7]} />
        <meshStandardMaterial color="#1f2937" />
      </mesh>
      <group ref={belt}>
        <Instances count={12} at={(i) => [BELT[0], 0.508, 0.15 - i * 0.3]}>
          <boxGeometry args={[0.64, 0.006, 0.03]} />
          <meshStandardMaterial color="#475569" />
        </Instances>
      </group>
      <mesh position={[BELT[0], 0.85, -3.35]}>
        <boxGeometry args={[0.9, 0.8, 0.05]} />
        <meshStandardMaterial color="#020617" />
      </mesh>
      <Instances count={6} at={(i) => [BELT[0] - 0.36 + i * 0.145, 0.9, -3.28]}>
        <boxGeometry args={[0.13, 0.7, 0.02]} />
        <meshStandardMaterial color="#111827" />
      </Instances>

      {security && (
        <group position={[BELT[0], 0, -1.3]}>
          {/* tunnel à rayons X du poste d'inspection filtrage */}
          <mesh position={[0, 0.95, 0]}>
            <boxGeometry args={[1.05, 0.9, 1.5]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.82, 0.76]}>
            <boxGeometry args={[0.7, 0.62, 0.02]} />
            <meshStandardMaterial color="#020617" />
          </mesh>
          <mesh position={[0, 1.42, 0.2]}>
            <boxGeometry args={[1.07, 0.06, 0.5]} />
            <meshStandardMaterial color={accent} />
          </mesh>
        </group>
      )}
      <Suitcase innerRef={bag} lidRef={lid} tagRef={tag} color={SUITCASE_COLORS[0]} />

      {/* personnages */}
      <Person
        ref={agent}
        position={[-0.3, 0, -0.75]}
        outfit={security ? '#111827' : '#1e3a8a'}
        scarf={security ? '#facc15' : '#ef4444'}
        hat={security ? 'cap' : 'bun'}
        hair="#4a2c17"
        skin="#c68863"
        armL={agentArmL}
        armR={agentArmR}
      />
      <Person ref={pax} position={[0.4, 0, 1.2]} rotation={[0, Math.PI, 0]} outfit="#0d9488" legs="#334155" skin="#f1c7a3" hair="#1c1917" />
      {[
        ['#f59e0b', '#7c2d12', '#8d5524'],
        ['#be185d', '#1e293b', '#f1c7a3'],
      ].map(([o, h, sk], i) => (
        <Person key={i} ref={(el) => (queue.current[i] = el)} position={[-0.5 - i * 0.35, 0, 2.4 + i]} rotation={[0, Math.PI, 0]} outfit={o} hair={h} skin={sk} />
      ))}

      <Particles ref={fx} max={200} additive />
      <Particles ref={bits} max={tier === 'low' ? 160 : 300} geometry="box" />
    </>
  )
}
