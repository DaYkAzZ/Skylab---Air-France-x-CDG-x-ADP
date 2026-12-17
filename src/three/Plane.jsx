import { forwardRef, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Instances } from './common/Instances.jsx'

// Avion de ligne stylisé (low-poly), construit à partir de primitives.
// Le nez pointe vers -Z. Les refs `engines` et `gear` permettent à la scène
// d'émettre de la fumée depuis les moteurs et de sortir le train d'atterrissage.

const white = new THREE.MeshStandardMaterial({ color: '#f4f7fb', roughness: 0.35, metalness: 0.15 })
const grey = new THREE.MeshStandardMaterial({ color: '#c9d2de', roughness: 0.5, metalness: 0.4 })
const dark = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.2, metalness: 0.6 })
const glass = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.05, metalness: 0.9 })

function wingShape(span, root, tip, sweep) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.lineTo(span, sweep)
  s.lineTo(span, sweep + tip)
  s.lineTo(0, root)
  s.closePath()
  return s
}

function Wing({ side = 1, span = 2.3, root = 1.1, tip = 0.35, sweep = 0.75, thick = 0.07, material, position, rotation }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(wingShape(span, root, tip, sweep), { depth: thick, bevelEnabled: false })
    g.translate(0, 0, -thick / 2)
    g.rotateX(Math.PI / 2) // à plat dans le plan XZ
    return g
  }, [span, root, tip, sweep, thick])
  return (
    <mesh geometry={geo} material={material} position={position} rotation={rotation} scale={[side, 1, 1]} castShadow />
  )
}

function Engine({ position, innerRef }) {
  const fan = useRef()
  useFrame((_, dt) => fan.current && (fan.current.rotation.z += dt * 30))
  return (
    <group position={position} ref={innerRef}>
      <mesh material={grey} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.17, 0.75, 20, 1, true]} />
      </mesh>
      <mesh material={dark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.3]} ref={fan}>
        <cylinderGeometry args={[0.18, 0.18, 0.02, 8]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.36]}>
        <coneGeometry args={[0.1, 0.25, 12]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
    </group>
  )
}

const Plane = forwardRef(function Plane({ accent = '#0ea5e9', accent2 = '#f97316', engines, gear }, ref) {
  const accentMat = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.35, metalness: 0.2 }), [accent])
  const accent2Mat = useMemo(() => new THREE.MeshStandardMaterial({ color: accent2, roughness: 0.35 }), [accent2])

  return (
    <group ref={ref}>
      {/* Fuselage */}
      <mesh material={white} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.34, 3.4, 10, 24]} />
      </mesh>
      {/* Bande de livrée */}
      <mesh material={accentMat} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0.1]} scale={[1.015, 1, 1.015]}>
        <cylinderGeometry args={[0.34, 0.34, 3.2, 24, 1, true, Math.PI * 0.55, Math.PI * 0.9]} />
      </mesh>
      {/* Hublots (instanciés : 1 draw call) */}
      <Instances count={28} at={(i) => [0.335 * (i % 2 ? 1 : -1), 0.08, -1.25 + (i >> 1) * 0.19]}>
        <boxGeometry args={[0.02, 0.07, 0.08]} />
        <meshStandardMaterial color="#1e293b" roughness={0.05} metalness={0.9} />
      </Instances>
      {/* Cockpit */}
      <mesh material={glass} position={[0, 0.14, -1.95]} rotation={[-0.5, 0, 0]}>
        <boxGeometry args={[0.42, 0.12, 0.25]} />
      </mesh>

      {/* Ailes */}
      <Wing side={1} material={white} position={[0.2, -0.12, -0.6]} />
      <Wing side={-1} material={white} position={[-0.2, -0.12, -0.6]} />
      {/* Winglets */}
      {[-1, 1].map((s) => (
        <mesh key={s} material={accentMat} position={[2.5 * s, 0.05, 0.4]} rotation={[0, 0, -0.2 * s]}>
          <boxGeometry args={[0.04, 0.4, 0.3]} />
        </mesh>
      ))}

      {/* Moteurs */}
      <Engine position={[1.05, -0.38, -0.55]} innerRef={(el) => engines && (engines.current[0] = el)} />
      <Engine position={[-1.05, -0.38, -0.55]} innerRef={(el) => engines && (engines.current[1] = el)} />

      {/* Empennage */}
      <Wing side={1} span={0.95} root={0.6} tip={0.25} sweep={0.45} material={white} position={[0.12, 0.05, 1.45]} />
      <Wing side={-1} span={0.95} root={0.6} tip={0.25} sweep={0.45} material={white} position={[-0.12, 0.05, 1.45]} />
      <Wing
        side={1}
        span={1.05}
        root={0.95}
        tip={0.4}
        sweep={0.7}
        thick={0.06}
        material={accentMat}
        position={[0, 0.2, 1.2]}
        rotation={[0, 0, Math.PI / 2]}
      />
      <mesh material={accent2Mat} position={[0, 0.95, 2.05]} rotation={[0.55, 0, 0]}>
        <boxGeometry args={[0.065, 0.28, 0.12]} />
      </mesh>

      {/* Feux de navigation */}
      <mesh position={[2.48, -0.08, 0.15]}>
        <sphereGeometry args={[0.05]} />
        <meshBasicMaterial color={[0.2, 4, 0.6]} toneMapped={false} />
      </mesh>
      <mesh position={[-2.48, -0.08, 0.15]}>
        <sphereGeometry args={[0.05]} />
        <meshBasicMaterial color={[4, 0.2, 0.2]} toneMapped={false} />
      </mesh>
      <Beacon />

      {/* Train d'atterrissage */}
      <group ref={gear} visible={false}>
        {[
          [0, -1.6],
          [0.45, 0.1],
          [-0.45, 0.1],
        ].map(([x, z], i) => (
          <group key={i} position={[x, -0.45, z]}>
            <mesh material={grey}>
              <cylinderGeometry args={[0.025, 0.025, 0.35]} />
            </mesh>
            <mesh material={dark} position={[0, -0.2, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.09, 0.09, 0.12, 14]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
})

function Beacon() {
  const m = useRef()
  useFrame(({ clock }) => {
    if (m.current) m.current.visible = Math.sin(clock.elapsedTime * 6) > 0.6
  })
  return (
    <mesh ref={m} position={[0, 0.38, 0.2]}>
      <sphereGeometry args={[0.045]} />
      <meshBasicMaterial color={[5, 0.6, 0.3]} toneMapped={false} />
    </mesh>
  )
}

export default Plane
