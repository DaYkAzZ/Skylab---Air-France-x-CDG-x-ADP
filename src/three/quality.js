// Détection du palier de qualité 3D. Forçable via ?q=low | ?q=high
export function detectTier() {
  const q = new URLSearchParams(location.search).get('q')
  if (q === 'low' || q === 'high') return q
  const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || window.innerWidth <= 700
  const cores = navigator.hardwareConcurrency || 4
  const mem = navigator.deviceMemory || 8
  return mobile || cores <= 4 || mem <= 4 ? 'low' : 'high'
}

export const TIERS = {
  high: { dpr: [1, 1.5], bloom: true, particles: 900, clouds: 1, antialias: true },
  low: { dpr: 1, bloom: false, particles: 400, clouds: 0.5, antialias: false },
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}
