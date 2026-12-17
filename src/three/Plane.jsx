import { forwardRef, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Instances } from './common/Instances.jsx'

// Avion de ligne stylisé (low-poly), construit à partir de primitives.
// Le nez pointe vers -Z. Les refs `engines` et `gear` permettent à la scène
// d'émettre de la fumée depuis les moteurs et de sortir le train d'atterrissage.

// Livrée (docs/direction-artistique.md §8) : blanc satiné, ventre gris clair.
const white = new THREE.MeshStandardMaterial({ color: '#F4F4F1', roughness: 0.45, metalness: 0.05 })
const belly = new THREE.MeshStandardMaterial({ color: '#E6E7EA', roughness: 0.55, metalness: 0.05 })
const grey = new THREE.MeshStandardMaterial({ color: '#C9CCD3', roughness: 0.4, metalness: 0.5 })
const dark = new THREE.MeshStandardMaterial({ color: '#16181E', roughness: 0.3, metalness: 0.4 })
const glass = new THREE.MeshStandardMaterial({ color: '#16181E', roughness: 0.1, metalness: 0.7 })
const navy = new THREE.MeshStandardMaterial({ color: '#051039', roughness: 0.45 })

const NAVY = '#051039'
const RED = '#E1141C'

// Dérive : texture canvas posée sur les faces de l'extrusion (UV = coordonnées du profil).
// partner : 3 bandes marine + 1 rouge, obliques vers l'arrière (signature Air France).
// skylab  : livrée neutre, un seul filet rouge.
function finTexture(kind, span, chord) {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')
  g.fillStyle = '#F4F4F1'
  g.fillRect(0, 0, 256, 256)
  const bands = kind === 'partner' ? [NAVY, NAVY, NAVY, RED] : [RED]
  const w = kind === 'partner' ? 0.075 : 0.06
  // bande k : entre les droites v = 0.85 u + c et v = 0.85 u + c + w (u = hauteur, v = corde)
  bands.forEach((col, k) => {
    const c0 = 0.05 + k * (w + 0.035) + (kind === 'partner' ? 0 : 0.12)
    const pts = [
      [0, c0],
      [1, c0 + 0.85],
      [1, c0 + 0.85 + w],
      [0, c0 + w],
    ]
    g.fillStyle = col
    g.beginPath()
    pts.forEach(([u, v], i) => (i ? g.lineTo : g.moveTo).call(g, u * 256, (1 - v) * 256))
    g.fill()
  })
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.repeat.set(1 / span, 1 / chord)
  return t
}

// Titre du fuselage : logo officiel Air France si /brand/air-france.svg existe (livrée partner),
// sinon texte. L'immatriculation fictive F-SKYL évite toute confusion avec un appareil réel.
function decalTexture(draw, w = 1024, h = 128) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  const paint = (img) => {
    const g = c.getContext('2d')
    g.clearRect(0, 0, w, h)
    draw(g, w, h, img)
    t.needsUpdate = true
  }
  paint()
  document.fonts?.ready.then(() => paint())
  return { t, paint }
}

function useTitle(kind) {
  return useMemo(() => {
    const { t, paint } = decalTexture((g, w, h, img) => {
      if (img) {
        const k = Math.min((w * 0.9) / img.width, (h * 0.8) / img.height)
        g.drawImage(img, 0, (h - img.height * k) / 2, img.width * k, img.height * k)
        return
      }
      g.fillStyle = NAVY
      g.font = `900 ${h * 0.62}px Archivo, Arial, sans-serif`
      g.textBaseline = 'middle'
      g.fillText('SKYLAB', 0, h * 0.52)
      const tw = g.measureText('SKYLAB').width
      g.fillStyle = RED
      g.fillRect(tw + 18, h * 0.3, 10, h * 0.44)
      g.fillStyle = NAVY
      g.font = `500 ${h * 0.36}px Hind, Arial, sans-serif`
      g.fillText('ENGLISH LAB', tw + 44, h * 0.54)
    })
    if (kind === 'partner') {
      const img = new Image()
      img.onload = () => paint(img)
      img.onerror = () => {
        if (img.src.endsWith('.svg')) img.src = '/brand/air-france.png'
      }
      img.src = '/brand/air-france.svg'
    }
    return t
  }, [kind])
}

function useRegistration() {
  return useMemo(
    () =>
      decalTexture(
        (g, w, h) => {
          g.fillStyle = NAVY
          g.font = `700 ${h * 0.7}px "B612 Mono", monospace`
          g.textBaseline = 'middle'
          g.fillText('F-SKYL', 0, h * 0.55)
        },
        512,
        128,
      ).t,
    [],
  )
}

// Un décor posé tangent au fuselage, de chaque côté, à l'angle `angle` au-dessus de l'horizontale.
function SideDecal({ map, z, width, height, angle = 0.5, r = 0.346 }) {
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.45, polygonOffset: true, polygonOffsetFactor: -2 }),
    [map],
  )
  return [1, -1].map((side) => (
    <group key={side} rotation={[0, 0, angle * side]}>
      <mesh material={mat} position={[r * side, 0, z]} rotation={[0, (Math.PI / 2) * side, 0]}>
        <planeGeometry args={[width, height]} />
      </mesh>
    </group>
  ))
}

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
      <mesh material={white} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.2, 0.17, 0.75, 20, 1, true]} />
      </mesh>
      <mesh material={grey} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.37]}>
        <torusGeometry args={[0.19, 0.025, 6, 20]} />
      </mesh>
      <mesh material={dark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.3]} ref={fan}>
        <cylinderGeometry args={[0.18, 0.18, 0.02, 8]} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.36]}>
        <coneGeometry args={[0.1, 0.25, 12]} />
        <meshStandardMaterial color="#16181E" />
      </mesh>
    </group>
  )
}

// livery : 'partner' (Air France : bandes de dérive + logo officiel s'il est fourni)
//          'skylab'  (neutre : pour l'avion qui peut s'écraser dans le quiz, cf. DA §8)
const Plane = forwardRef(function Plane({ livery = 'partner', engines, gear }, ref) {
  const finMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: finTexture(livery, 1.05, 0.95 + 0.7 - 0.55), roughness: 0.45, metalness: 0.05 }),
    [livery],
  )
  const title = useTitle(livery)
  const reg = useRegistration()

  return (
    <group ref={ref}>
      {/* Fuselage + ventre */}
      <mesh material={white} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.34, 3.4, 10, 24]} />
      </mesh>
      <mesh material={belly} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.1]} scale={[1.012, 1, 1.012]}>
        <cylinderGeometry args={[0.34, 0.34, 3.3, 24, 1, true, Math.PI * 0.62, Math.PI * 0.76]} />
      </mesh>
      {/* Titre (avant, au-dessus des hublots) et immatriculation (arrière) */}
      <SideDecal map={title} z={-0.75} width={1.15} height={0.144} angle={0.62} />
      <SideDecal map={reg} z={1.35} width={0.42} height={0.105} angle={0.42} />
      {/* Hublots (instanciés : 1 draw call) */}
      <Instances count={28} at={(i) => [0.335 * (i % 2 ? 1 : -1), 0.08, -1.25 + (i >> 1) * 0.19]}>
        <boxGeometry args={[0.02, 0.07, 0.08]} />
        <meshStandardMaterial color="#16181E" roughness={0.1} metalness={0.6} />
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
        <mesh key={s} material={navy} position={[2.5 * s, 0.05, 0.4]} rotation={[0, 0, -0.2 * s]}>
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
        material={finMat}
        position={[0, 0.2, 1.2]}
        rotation={[0, 0, Math.PI / 2]}
      />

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
