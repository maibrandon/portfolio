import './pubPreview.css'

// A still of the actual pub for the Brandon's Pub project card. No scene
// stack: Simplified Mode stays Three-free.
export function PubPreview() {
  return (
    <a
      className="pub-preview"
      href="/pub"
      aria-label="Step inside Brandon's Pub"
    >
      <img
        src="/booth-preview.jpg"
        alt="The gang around their table inside Brandon's Pub"
        loading="lazy"
      />
      <span className="pub-preview-cta">Step inside →</span>
    </a>
  )
}
