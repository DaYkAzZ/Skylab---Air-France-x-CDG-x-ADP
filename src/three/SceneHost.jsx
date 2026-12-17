import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { detectTier, TIERS } from './quality.js'
import FlightScene from './scenes/FlightScene.jsx'
import TerminalScene from './scenes/TerminalScene.jsx'
import RampScene from './scenes/RampScene.jsx'
import CabinScene from './scenes/CabinScene.jsx'

// Hôte 3D unique : un seul contexte WebGL, la scène change selon la question.
// Chargé à la demande (React.lazy) pour ne pas alourdir la landing ni le dashboard.
// scene : 'flight' | 'forces' | 'terminal' | 'security' | 'ramp' | 'cabin'

function Scene({ scene, event, mode, accent, dest, tier }) {
  // un événement ne concerne que la scène sur laquelle il a été déclenché
  const ev = event && event.scene === scene ? event : null
  const common = { event: ev, accent, tier }
  switch (scene) {
    case 'terminal':
      return <TerminalScene {...common} dest={dest} />
    case 'security':
      return <TerminalScene {...common} dest={dest} variant="security" />
    case 'ramp':
      return <RampScene {...common} />
    case 'cabin':
      return <CabinScene {...common} />
    case 'forces':
      return <FlightScene {...common} mode={mode} forces />
    default:
      return <FlightScene {...common} mode={mode} />
  }
}

// Overlay de mesure : ajouter ?perf à l'URL
function PerfProbe({ out, tier }) {
  const gl = useThree((s) => s.gl)
  const acc = useRef({ n: 0, t: 0 })
  useEffect(() => {
    gl.info.autoReset = false // compter aussi les passes de post-process
    return () => (gl.info.autoReset = true)
  }, [gl])
  useFrame((_, dt) => {
    const a = acc.current
    const calls = gl.info.render.calls
    const tris = gl.info.render.triangles
    gl.info.reset()
    a.n++
    a.t += dt
    if (a.t > 0.5 && out.current) {
      out.current.textContent = `${Math.round(a.n / a.t)} fps · ${calls} draw calls · ${(tris / 1000).toFixed(1)}k tris · ${tier}`
      a.n = a.t = 0
    }
  })
  return null
}

export default function SceneHost({ scene = 'flight', event, mode = 'quiz', accent = '#0ea5e9', dest = 'JFK', className }) {
  const [tier, setTier] = useState(detectTier)
  const cfg = TIERS[tier]
  const perfOut = useRef()
  const showPerf = typeof location !== 'undefined' && location.search.includes('perf')

  return (
    <div className={className}>
      <Canvas
        dpr={cfg.dpr}
        camera={{ position: [5.5, 2.1, 8], fov: 45, near: 0.1, far: 1000 }}
        gl={{ antialias: cfg.antialias, toneMapping: THREE.ACESFilmicToneMapping, powerPreference: 'high-performance' }}
      >
        {/* bascule automatique en qualité basse si le FPS chute */}
        <PerformanceMonitor onDecline={() => setTier('low')} />
        <Suspense fallback={null}>
          <Scene key={scene} scene={scene} event={event} mode={mode} accent={accent} dest={dest} tier={tier} />
        </Suspense>
        {cfg.bloom && (
          <EffectComposer multisampling={0}>
            <Bloom mipmapBlur luminanceThreshold={1} intensity={1.1} radius={0.7} />
            <Vignette offset={0.25} darkness={0.55} />
          </EffectComposer>
        )}
        {showPerf && <PerfProbe out={perfOut} tier={tier} />}
      </Canvas>
      {showPerf && <div ref={perfOut} className="perf-overlay" />}
    </div>
  )
}
