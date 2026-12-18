import { useEffect, useLayoutEffect, useRef } from 'react'
import { FOCUS, SCENES } from '../scenes/index.js'

const ACTION = { correct: 'correct', wrong: 'wrong', fail: 'wrong', land: 'finish' }
const W = 1600
const H = 900

// Scène métier 2.5D : un <svg> redessiné quand la scène change, animé à chaque événement
// { type: correct | wrong | fail | land, id }.
// Le cadrage suit le point d'action de la scène (FOCUS) : sur un écran étroit, on garde
// les personnages visibles au lieu de couper le décor au centre.
export default function Scene2D({ scene, event, className = '', livery }) {
  const svgRef = useRef(null)
  const ctl = useRef(null)
  const played = useRef(null)

  useEffect(() => {
    const svg = svgRef.current
    svg.getAnimations?.({ subtree: true }).forEach((a) => a.cancel())
    const ui = {
      vignette() {},
      banner() {},
      toast() {},
      shake() {
        svg.animate([0, -10, 9, -7, 5, -3, 0].map((d, i) => ({ transform: `translate(${d}px, ${i % 2 ? 4 : -4}px)` })), { duration: 500 })
      },
    }
    ctl.current = (SCENES[scene] || SCENES.flight)(svg, ui, { livery })
  }, [scene, livery])

  useLayoutEffect(() => {
    const svg = svgRef.current
    const frame = () => {
      const { width, height } = svg.getBoundingClientRect()
      if (!width || !height) return
      // Petit écran (téléphone) : on ne garde que le bas de la scène, là où sont les personnages.
      const h = width < 600 ? 620 : H
      const y0 = H - h - (width < 600 ? 20 : 0)
      const w = Math.min(W, (h * width) / height)
      const focus = FOCUS[scene] ?? W / 2
      const x0 = Math.max(0, Math.min(W - w, focus - w / 2))
      svg.setAttribute('viewBox', `${x0.toFixed(0)} ${y0} ${w.toFixed(0)} ${h}`)
    }
    frame()
    const ro = new ResizeObserver(frame)
    ro.observe(svg)
    return () => ro.disconnect()
  }, [scene])

  useEffect(() => {
    if (!event || event.id === played.current || !ctl.current) return
    played.current = event.id
    ctl.current[ACTION[event.type]]?.().catch(() => {})
  }, [event])

  return <svg ref={svgRef} className={`scene2d ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" />
}
