import { forwardRef } from 'react'

// Personnage low-poly (~1,75 de haut, pieds en y=0, regarde vers +Z).
// Les bras pivotent à l'épaule : armL / armR (rotation.x < 0 = bras levé vers l'avant,
// rotation.z = bras écarté sur le côté).
// outfit : couleur du haut ; vest : gilet haute visibilité ; hat : 'cap' | 'pilot' | 'bun' | null
const Person = forwardRef(function Person(
  { outfit = '#1e3a8a', legs = '#1f2937', skin = '#e8b48a', hair = '#3b2416', vest = false, hat = null, scarf, armL, armR, hold, holdBoth = false, ...props },
  ref,
) {
  const top = vest ? '#f97316' : outfit
  return (
    <group ref={ref} {...props}>
      {/* jambes */}
      {[-0.11, 0.11].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]}>
          <boxGeometry args={[0.15, 0.84, 0.17]} />
          <meshStandardMaterial color={legs} roughness={0.8} />
        </mesh>
      ))}
      {/* buste */}
      <mesh position={[0, 1.12, 0]}>
        <capsuleGeometry args={[0.22, 0.42, 4, 10]} />
        <meshStandardMaterial color={top} roughness={0.7} />
      </mesh>
      {vest &&
        [1.0, 1.22].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <cylinderGeometry args={[0.235, 0.235, 0.05, 12, 1, true]} />
            <meshBasicMaterial color={[1.6, 1.6, 1.4]} toneMapped={false} />
          </mesh>
        ))}
      {scarf && (
        <mesh position={[0, 1.45, 0.08]} rotation={[0.3, 0, 0]}>
          <torusGeometry args={[0.13, 0.04, 6, 12]} />
          <meshStandardMaterial color={scarf} />
        </mesh>
      )}
      {/* tête */}
      <mesh position={[0, 1.62, 0]}>
        <sphereGeometry args={[0.16, 14, 12]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.68, -0.03]} scale={[1.05, 0.75, 1.05]}>
        <sphereGeometry args={[0.165, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={hair} roughness={0.9} />
      </mesh>
      {hat === 'cap' && (
        <group position={[0, 1.74, 0]}>
          <mesh>
            <cylinderGeometry args={[0.17, 0.17, 0.08, 14]} />
            <meshStandardMaterial color={outfit} />
          </mesh>
          <mesh position={[0, -0.03, 0.15]}>
            <boxGeometry args={[0.24, 0.02, 0.14]} />
            <meshStandardMaterial color={outfit} />
          </mesh>
        </group>
      )}
      {hat === 'pilot' && (
        <group position={[0, 1.76, 0]}>
          <mesh>
            <cylinderGeometry args={[0.2, 0.17, 0.1, 14]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 0, 0.17]}>
            <boxGeometry args={[0.06, 0.04, 0.02]} />
            <meshBasicMaterial color={[2, 1.6, 0.4]} toneMapped={false} />
          </mesh>
        </group>
      )}
      {hat === 'bun' && (
        <mesh position={[0, 1.72, -0.15]}>
          <sphereGeometry args={[0.08, 10, 8]} />
          <meshStandardMaterial color={hair} />
        </mesh>
      )}
      {/* bras */}
      {[
        [-1, armL],
        [1, armR],
      ].map(([s, r]) => (
        <group key={s} ref={r} position={[0.29 * s, 1.36, 0]}>
          <mesh position={[0, -0.3, 0]}>
            <capsuleGeometry args={[0.065, 0.45, 4, 8]} />
            <meshStandardMaterial color={top} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.6, 0]}>
            <sphereGeometry args={[0.07, 8, 8]} />
            <meshStandardMaterial color={skin} />
          </mesh>
          {hold && s === 1 && <group position={[0, -0.62, 0]}>{hold}</group>}
          {hold && s === -1 && holdBoth && <group position={[0, -0.62, 0]}>{hold}</group>}
        </group>
      ))}
    </group>
  )
})

export default Person
