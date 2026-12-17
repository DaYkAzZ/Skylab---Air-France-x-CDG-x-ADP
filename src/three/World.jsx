import { forwardRef, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Ciel dégradé (shader) — palette « golden hour ».
export function SkyDome({ top = '#0b1d4a', mid = '#3b6fd6', horizon = '#ffb27a' }) {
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
                               : mix(horizon, vec3(0.55,0.5,0.6), smoothstep(0.0,-0.3,h));
            // halo du soleil
            vec3 sun = normalize(vec3(-0.6, 0.08, -1.0));
            float d = max(dot(vP, sun), 0.0);
            col += vec3(1.0,0.75,0.45) * pow(d, 64.0) * 1.6 + vec3(1.0,0.55,0.3) * pow(d, 6.0) * 0.35;
            gl_FragColor = vec4(col, 1.0);
          }`}
      />
    </mesh>
  )
}

const puffGeo = new THREE.IcosahedronGeometry(1, 1)
const puffMat = new THREE.MeshStandardMaterial({
  color: '#ffffff',
  emissive: '#ffd9c2',
  emissiveIntensity: 0.18,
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

// Nuages qui défilent vers la caméra pour donner la sensation de vitesse.
export const Clouds = forwardRef(function Clouds({ count = 26, area = [60, 12], y = [-3, 6], speed, sea = false }, ref) {
  const groups = useRef([])
  const clouds = useMemo(() => {
    let seed = sea ? 7 : 3
    const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    return Array.from({ length: count }, () => {
      let x = (rand() - 0.5) * area[0]
      if (!sea && Math.abs(x) < 10) x += Math.sign(x || 1) * 10 // dégage le couloir de l'avion et de la caméra
      return {
        x,
        y: y[0] + rand() * (y[1] - y[0]),
        z: -140 + rand() * 155,
        scale: sea ? 2.5 + rand() * 2.5 : 0.8 + rand() * 1.4,
        puffs: makeCloud(rand),
      }
    })
  }, [count, sea])

  useFrame((_, dt) => {
    const v = speed.current * Math.min(dt, 0.05)
    groups.current.forEach((g, i) => {
      if (!g) return
      g.position.z += v * (sea ? 0.6 : 1)
      if (g.position.z > 15) g.position.z -= 155
    })
  })

  return (
    <group ref={ref}>
      {clouds.map((cl, i) => (
        <group
          key={i}
          ref={(el) => (groups.current[i] = el)}
          position={[cl.x, cl.y, cl.z]}
          scale={[cl.scale, cl.scale * (sea ? 0.45 : 0.75), cl.scale]}
        >
          {cl.puffs.map((p, j) => (
            <mesh key={j} geometry={puffGeo} material={puffMat} position={p.p} scale={p.s} />
          ))}
        </group>
      ))}
    </group>
  )
})

// Sol + piste (visible pendant l'atterrissage).
export const Airport = forwardRef(function Airport({ speed }, ref) {
  const stripes = useRef()
  const lights = useMemo(() => Array.from({ length: 40 }, (_, i) => i), [])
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
        {Array.from({ length: 30 }, (_, i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 10 - i * 8]}>
            <planeGeometry args={[0.18, 3]} />
            <meshBasicMaterial color="#f8fafc" />
          </mesh>
        ))}
        {lights.map((i) =>
          [-1, 1].map((s) => (
            <mesh key={i + '' + s} position={[3.2 * s, 0.08, 10 - i * 4]}>
              <sphereGeometry args={[0.07, 6, 6]} />
              <meshBasicMaterial color={i % 2 ? [3, 2.4, 1] : [0.6, 2, 4]} toneMapped={false} />
            </mesh>
          )),
        )}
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
