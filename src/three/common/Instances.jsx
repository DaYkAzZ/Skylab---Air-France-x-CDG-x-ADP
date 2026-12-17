import { useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'

// Petit utilitaire : N instances statiques positionnées par at(i).
export function Instances({ count, at, rot = [0, 0, 0], children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < count; i++) {
      o.position.set(...at(i))
      o.rotation.set(...rot)
      o.updateMatrix()
      ref.current.setMatrixAt(i, o.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [count])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      {children}
    </instancedMesh>
  )
}
