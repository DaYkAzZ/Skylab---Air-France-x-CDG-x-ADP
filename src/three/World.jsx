import { forwardRef, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Instances } from './common/Instances.jsx'

// Ciel dégradé (shader) — palette « golden hour ».
// « Ciel de Roissy » (DA §9) : zénith bleu gris, horizon brumeux, soleil bas et froid.
export function SkyDome({ top = '#4F6F9C', mid = '#7F9BC0', horizon = '#D9E1E8' }) {
  const uniforms = useMemo(
    () => ({
      top: { value: new THREE.Color(top) },
      mid: { value: new THREE.Color(mid) },
      horizon: { value: new THREE.Color(horizon) },
    }),
    [top, mid, horizon],
  )
  return (
    <mesh scale={400}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={`uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; varying vec3 vP;
          void main(){
            float h = vP.y;
            vec3 col = h > 0.0 ? mix(mix(horizon, mid, smoothstep(0.0, 0.25, h)), top, smoothstep(0.25, 0.9, h))
                               : mix(horizon, vec3(0.62,0.66,0.7), smoothstep(0.0,-0.3,h));
            // halo du soleil
            vec3 sun = normalize(vec3(-0.6, 0.08, -1.0));
            float d = max(dot(vP, sun), 0.0);
            col += vec3(1.0,0.96,0.9) * pow(d, 96.0) * 1.2 + vec3(1.0,0.95,0.88) * pow(d, 8.0) * 0.18;
            gl_FragColor = vec4(col, 1.0);
          }`}
      />
    </mesh>
  )
}

const puffGeo = new THREE.IcosahedronGeometry(1, 1)
const puffMat = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  emissive: '#e9eef4',
  emissiveIntensity: 0.22,
  roughness: 1,
  flatShading: true,
})

function makeCloud(rand) {
  const n = 4 + Math.floor(rand() * 4)
  return Array.from({ length: n }, (_, i) => ({
    p: [(i - n / 2) * 0.9 + rand() * 0.4, rand() * 0.5, (rand() - 0.5) * 1.2],
    s: 0.7 + rand() * 0.9,
  }))
}

const m4 = new THREE.Object3D()

// Nuages qui défilent vers la caméra (sensation de vitesse).
// Optimisé : un seul InstancedMesh pour toutes les « bouffées » = 1 draw call.
export const Clouds = forwardRef(function Clouds({ count = 26, area = [60, 12], y = [-3, 6], speed, sea = false }, ref) {
  const mesh = useRef()
  const { clouds, total } = useMemo(() => {
    let seed = sea ? 7 : 3
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    let total = 0
    const clouds = Array.from({ length: count }, () => {
      let x = (rand() - 0.5) * area[0]
      if (!sea && Math.abs(x) < 10) x += Math.sign(x || 1) * 10 // dégage le couloir de l'avion et de la caméra
      const sc = sea ? 2.5 + rand() * 2.5 : 0.8 + rand() * 1.4
      const puffs = makeCloud(rand)
      total += puffs.length
      return { x, y: y[0] + rand() * (y[1] - y[0]), z: -140 + rand() * 155, sx: sc, sy: sc * (sea ? 0.45 : 0.75), puffs }
    })
    return { clouds, total }
  }, [count, sea])

  useFrame((_, dt) => {
    const m = mesh.current
    if (!m) return
    const v = speed.current * Math.min(dt, 0.05) * (sea ? 0.6 : 1)
    let i = 0
    for (const cl of clouds) {
      cl.z += v
      if (cl.z > 15) cl.z -= 155
      for (const p of cl.puffs) {
        m4.position.set(cl.x + p.p[0] * cl.sx, cl.y + p.p[1] * cl.sy, cl.z + p.p[2] * cl.sx)
        m4.scale.set(p.s * cl.sx, p.s * cl.sy, p.s * cl.sx)
        m4.updateMatrix()
        m.setMatrixAt(i++, m4.matrix)
      }
    }
    m.instanceMatrix.needsUpdate = true
  })

  return (
    <group ref={ref}>
      <instancedMesh ref={mesh} args={[puffGeo, puffMat, total]} frustumCulled={false} />
    </group>
  )
})

// Sol + piste (visible pendant l'atterrissage).
export const Airport = forwardRef(function Airport({ speed }, ref) {
  const stripes = useRef()
  useFrame((_, dt) => {
    if (!stripes.current) return
    stripes.current.position.z += speed.current * Math.min(dt, 0.05)
    if (stripes.current.position.z > 8) stripes.current.position.z -= 8
  })
  return (
    <group ref={ref} position={[0, -60, 0]} visible={false}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial color="#5d7a4a" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -60]}>
        <planeGeometry args={[6, 240]} />
        <meshStandardMaterial color="#2b2f36" roughness={0.9} />
      </mesh>
      <group ref={stripes}>
        <Instances count={30} at={(i) => [0, 0.02, 10 - i * 8]} rot={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.18, 3]} />
          <meshBasicMaterial color="#f8fafc" />
        </Instances>
        <Instances count={80} at={(i) => [3.2 * (i % 2 ? 1 : -1), 0.08, 10 - (i >> 1) * 4]}>
          <sphereGeometry args={[0.07, 6, 6]} />
          <meshBasicMaterial color={[3, 2.4, 1]} toneMapped={false} />
        </Instances>
      </group>
      {/* Terminal stylisé au loin */}
      <mesh position={[-22, 3, -90]}>
        <boxGeometry args={[30, 6, 12]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh position={[-14, 10, -80]}>
        <cylinderGeometry args={[0.8, 1.2, 20, 12]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[-14, 21, -80]}>
        <cylinderGeometry args={[3, 2, 3, 12]} />
        <meshStandardMaterial color="#1e3a8a" metalness={0.6} roughness={0.2} />
      </mesh>
    </group>
  )
})

