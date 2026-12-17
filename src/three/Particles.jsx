import { forwardRef, useImperativeHandle, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Système de particules instancié (feu, fumée, étincelles, débris, vêtements, confettis).
// emit({ count, position, spread, velocity, randomVel, life, size, grow, color, color2, gravity, drag, floor, colors })
// - floor : hauteur du sol (rebond) ; colors : palette aléatoire (confettis)
// Optimisé : seules les particules vivantes sont mises à jour, rien n'est écrit quand tout est mort.
const tmp = new THREE.Object3D()
const c = new THREE.Color()
const dir = new THREE.Vector3()
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0)

const Particles = forwardRef(function Particles({ max = 800, additive = false, flat = false, getWind, geometry = 'ico' }, ref) {
  const mesh = useRef()
  const alive = useRef(0)
  const pool = useMemo(
    () =>
      Array.from({ length: max }, () => ({
        alive: false,
        p: new THREE.Vector3(),
        v: new THREE.Vector3(),
        r: new THREE.Euler(),
        life: 0,
        max: 1,
        size: 1,
        grow: 1,
        gravity: 0,
        drag: 0,
        floor: null,
        c1: new THREE.Color(),
        c2: new THREE.Color(),
      })),
    [max],
  )
  const cursor = useRef(0)

  useLayoutEffect(() => {
    const m = mesh.current
    for (let i = 0; i < max; i++) {
      m.setMatrixAt(i, ZERO)
      m.setColorAt(i, c.set('#ffffff'))
    }
    m.instanceMatrix.needsUpdate = true
    m.instanceColor.needsUpdate = true
  }, [max])

  useImperativeHandle(ref, () => ({
    emit({
      count = 10,
      position,
      spread = 0.1,
      velocity = [0, 0, 0],
      randomVel = 1,
      life = 1,
      size = 0.3,
      grow = 1,
      color = '#ffffff',
      color2,
      colors,
      gravity = 0,
      drag = 1,
      floor = null,
    }) {
      const setC = (dst, v) => (Array.isArray(v) ? dst.fromArray(v) : dst.set(v))
      for (let i = 0; i < count; i++) {
        const q = pool[cursor.current]
        cursor.current = (cursor.current + 1) % max
        if (!q.alive) alive.current++
        q.alive = true
        q.p.set(
          position.x + (Math.random() - 0.5) * spread,
          position.y + (Math.random() - 0.5) * spread,
          position.z + (Math.random() - 0.5) * spread,
        )
        dir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
        q.v.set(...velocity).addScaledVector(dir, randomVel * (0.4 + Math.random() * 0.6))
        q.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6)
        q.life = 0
        q.max = life * (0.7 + Math.random() * 0.6)
        q.size = size * (0.6 + Math.random() * 0.8)
        q.grow = grow
        q.gravity = gravity
        q.drag = drag
        q.floor = floor
        if (colors) {
          setC(q.c1, colors[(Math.random() * colors.length) | 0])
          q.c2.copy(q.c1)
        } else {
          setC(q.c1, color)
          setC(q.c2, color2 || color)
        }
      }
    },
  }))

  useFrame((_, dt) => {
    const m = mesh.current
    if (!m || alive.current === 0) return
    dt = Math.min(dt, 0.05)
    const wind = getWind ? getWind() : 0
    for (let i = 0; i < max; i++) {
      const q = pool[i]
      if (!q.alive) continue
      q.life += dt
      const k = q.life / q.max
      if (k >= 1) {
        q.alive = false
        alive.current--
        m.setMatrixAt(i, ZERO)
        continue
      }
      q.v.y -= q.gravity * dt
      q.v.multiplyScalar(1 - q.drag * dt)
      q.p.addScaledVector(q.v, dt)
      q.p.z += wind * dt
      if (q.floor !== null && q.p.y < q.floor) {
        q.p.y = q.floor
        q.v.y *= -0.35
        q.v.x *= 0.6
        q.v.z *= 0.6
      } else {
        q.r.x += dt * 2
        q.r.y += dt * 1.5
      }
      tmp.position.copy(q.p)
      tmp.rotation.copy(q.r)
      // grossit puis s'évanouit en rétrécissant
      const s = q.size * (1 + q.grow * k) * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1)
      tmp.scale.setScalar(Math.max(0.0001, s))
      tmp.updateMatrix()
      m.setMatrixAt(i, tmp.matrix)
      c.copy(q.c1).lerp(q.c2, k)
      m.setColorAt(i, c)
    }
    m.instanceMatrix.needsUpdate = true
    m.instanceColor.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, max]} frustumCulled={false}>
      {geometry === 'box' ? <boxGeometry args={[1, 0.6, 0.15]} /> : <icosahedronGeometry args={[0.5, 0]} />}
      {additive ? (
        <meshBasicMaterial toneMapped={false} blending={THREE.AdditiveBlending} depthWrite={false} transparent />
      ) : (
        <meshStandardMaterial flatShading={flat} roughness={1} />
      )}
    </instancedMesh>
  )
})

export default Particles
