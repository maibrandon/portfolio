import './pubPreview.css'

// A lightweight SVG diorama of the neighbourhood for the Brandon's Pub
// project card. No scene stack: Simplified Mode stays Three-free. Hover or
// keyboard focus opens the pub door and lights the windows; the streetcar
// and neighbours animate unless reduced motion is preferred.
export function PubPreview() {
  return (
    <a
      className="pub-preview"
      href="/outside"
      aria-label="Explore the neighbourhood outside Brandon's Pub"
    >
      <svg viewBox="0 0 360 210" role="img" aria-hidden="true">
        <rect className="pub-sky" width="360" height="210" />
        <circle className="pub-moon" cx="318" cy="34" r="13" />
        {/* neighbouring buildings */}
        <g className="pub-block">
          <rect x="8" y="62" width="62" height="104" />
          <rect x="282" y="52" width="70" height="114" />
        </g>
        <g className="pub-windows">
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x={18 + (i % 3) * 18}
              y={74 + Math.floor(i / 3) * 24}
              width="9"
              height="13"
            />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x={294 + (i % 3) * 19}
              y={64 + Math.floor(i / 3) * 25}
              width="9"
              height="13"
            />
          ))}
        </g>
        {/* the pub */}
        <g className="pub-house">
          <rect x="104" y="58" width="152" height="108" />
          <path d="M96 62 L180 30 L264 62 Z" />
          <rect className="pub-sign" x="138" y="70" width="84" height="18" rx="3" />
          <text x="180" y="83" textAnchor="middle">
            BRANDON’S PUB
          </text>
          <rect className="pub-window" x="118" y="100" width="34" height="38" />
          <rect className="pub-window" x="208" y="100" width="34" height="38" />
          <path className="pub-door-frame" d="M166 166 V104 h28 v62 Z" />
          <path className="pub-door" d="M168 166 V106 h24 v60 Z" />
          <circle className="pub-knob" cx="188" cy="137" r="2.2" />
        </g>
        {/* street */}
        <rect className="pub-street" y="166" width="360" height="44" />
        <g className="pub-tracks">
          <rect y="188" width="360" height="3" />
          <rect y="198" width="360" height="3" />
        </g>
        {/* 505 streetcar */}
        <g className="pub-streetcar">
          <rect x="0" y="150" width="86" height="34" rx="7" />
          <rect className="pub-car-window" x="8" y="157" width="16" height="12" />
          <rect className="pub-car-window" x="29" y="157" width="16" height="12" />
          <rect className="pub-car-window" x="50" y="157" width="16" height="12" />
          <text x="76" y="167" textAnchor="middle">
            505
          </text>
          <circle cx="18" cy="187" r="5" />
          <circle cx="68" cy="187" r="5" />
        </g>
        {/* neighbours + yellow umbrella */}
        <g className="pub-neighbour pub-neighbour-a">
          <circle cx="92" cy="146" r="7" />
          <path d="M84 166 q8 -16 16 0 Z" />
        </g>
        <g className="pub-neighbour pub-neighbour-b">
          <circle cx="272" cy="146" r="7" />
          <path d="M264 166 q8 -16 16 0 Z" />
        </g>
        <g className="pub-umbrella">
          <path d="M238 138 q14 -16 28 0 q-7 -4 -14 0 q-7 -4 -14 0 Z" />
          <path d="M252 138 v18 q0 6 -6 5" fill="none" />
        </g>
      </svg>
      <span className="pub-preview-cta">Step outside →</span>
    </a>
  )
}
