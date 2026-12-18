import { useEffect, useLayoutEffect, useRef } from 'react'
import { buildHangar } from '../scenes/hangar.js'

// Hangar 2.5D : toutes les baies dans un seul <svg>, la caméra glisse jusqu'à la baie active.
// Reconstruit seulement quand les baies changent (progression), sinon on ne fait que déplacer la caméra.
export default function HangarScene({ bays, active }) {
  const svgRef = useRef(null)
  const ctl = useRef(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const key = JSON.stringify(bays)

  useEffect(() => {
    const c = buildHangar(svgRef.current, bays)
    ctl.current = c
    c.goTo(activeRef.current, true)
    return () => c.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  useEffect(() => {
    ctl.current?.goTo(active)
  }, [active])

  // Téléphone : on recadre sur le centre de la baie (personnages plus grands), sans la charpente.
  useLayoutEffect(() => {
    const svg = svgRef.current
    const frame = () => svg.setAttribute('viewBox', svg.getBoundingClientRect().width < 600 ? '200 300 1200 600' : '0 0 1600 900')
    frame()
    const ro = new ResizeObserver(frame)
    ro.observe(svg)
    return () => ro.disconnect()
  }, [])

  return <svg ref={svgRef} className="hg-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true" />
}
