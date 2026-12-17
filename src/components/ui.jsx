// Briques visuelles de la DA « Livrée & Signalétique » (voir docs/direction-artistique.md)

// Pictogramme plein façon signalétique (Material Symbols Sharp, rempli).
// tile : dans un carré façon panneau ; tone : 'navy' (défaut) | 'yellow' | 'red' | 'plain'
export function Pictogram({ name, tile = false, tone = 'navy', size, className = '' }) {
  const glyph = (
    <span className="ms" aria-hidden="true" style={size ? { fontSize: size } : undefined}>
      {name}
    </span>
  )
  if (!tile) return <span className={`picto ${className}`}>{glyph}</span>
  return <span className={`picto-tile tone-${tone} ${className}`}>{glyph}</span>
}

// Texte de tableau des départs à volets : une tuile par caractère, animée au changement.
export function Flap({ text, tone = 'white', len, className = '' }) {
  const s = String(text ?? '').toUpperCase().padEnd(len || 0, ' ')
  return (
    <span className={`flap tone-${tone} ${className}`} key={s}>
      {[...s].map((ch, i) => (
        <span key={i} className="flap-ch" style={{ animationDelay: `${i * 35}ms` }}>
          {ch === ' ' ? ' ' : ch}
        </span>
      ))}
    </span>
  )
}

// Galons de manche (1 à 4 bandes dorées) : le code des grades de l'aviation.
export function Stripes({ count = 1, max = 4 }) {
  return (
    <span className="stripes" aria-label={`${count} galon(s)`}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className={i < count ? 'on' : ''} />
      ))}
    </span>
  )
}

// Bande partenaires. Les logos officiels se déposent dans public/brand/ (.svg ou .png) ;
// tant qu'un fichier manque, on affiche le nom en texte (jamais de logo redessiné).
const PARTNERS = [
  { id: 'air-france', name: 'Air France' },
  { id: 'groupe-adp', name: 'Groupe ADP' },
  { id: 'paris-aeroport', name: 'Paris Aéroport · CDG' },
]
export function Partners({ dark = false }) {
  return (
    <div className={`partners-strip ${dark ? 'dark' : ''}`}>
      <span className="caps-label">En partenariat avec</span>
      <div className="partners-logos">
        {PARTNERS.map((p) => (
          <span key={p.id} className={`partner partner-${p.id}`}>
            <img
              src={`/brand/${p.id}.svg`}
              alt={p.name}
              onLoad={(e) => e.currentTarget.parentElement.classList.add('has-logo')}
              onError={(e) => {
                // essaie .svg, puis .png ; sinon le nom en texte reste affiché
                const img = e.currentTarget
                if (img.src.endsWith('.svg')) img.src = `/brand/${p.id}.png`
                else img.style.display = 'none'
              }}
            />
            <span className="partner-name">{p.name}</span>
          </span>
        ))}
      </div>
    </div>
  )
}
