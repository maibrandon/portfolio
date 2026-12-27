import { lazy, Suspense, Component, type ReactNode } from 'react'
const Stage = lazy(() =>
  import('./Stage').then(({ Stage }) => ({ default: Stage })),
)
class SceneBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div className="pt-32 text-center">
        3D unavailable. Use the menu to explore.
      </div>
    ) : (
      this.props.children
    )
  }
}
import { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { people, contact } from './world'
import './style.css'

function Navigation({ page, go }: { page: string; go: (p: string) => void }) {
  const [menu, set] = useState(false)
  const root = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!menu) return
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) set(false)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      set(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside)
    window.addEventListener('keydown', escape, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside)
      window.removeEventListener('keydown', escape, true)
    }
  }, [menu])
  return (
    <header ref={root}>
      <button
        ref={toggle}
        className="toggle"
        aria-controls="portfolio"
        aria-expanded={menu}
        onClick={() => set(!menu)}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d={menu ? 'M4 4L16 16M4 16L16 4' : 'M2 4H18M2 10H14M2 16H18'} />
        </svg>
        Menu
      </button>
      <nav id="portfolio" aria-label="Portfolio" hidden={!menu}>
        <strong>
          Brandon Mai <span aria-hidden="true">✦</span>
        </strong>
        {['Home', ...people.map((p) => p.section), 'Contact'].map((s) => (
          <button
            key={s}
            aria-current={s === page ? 'page' : undefined}
            onClick={() => {
              set(false)
              toggle.current?.focus()
              go(s)
            }}
          >
            {s}
            {s === 'Contact' ? ' ↗' : ''}
          </button>
        ))}
      </nav>
    </header>
  )
}
function App() {
  const [page, go] = useState('Home')
  const item = [...people, contact].find((p) => p.section === page)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') go(item ? 'Booth' : 'Home')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [item])
  return (
    <main>
      <SceneBoundary>
        <Suspense
          fallback={<div className="pt-32 text-center">Lighting the pub…</div>}
        >
          <Stage {...{ page, go }} />
        </Suspense>
      </SceneBoundary>
      <Navigation {...{ page, go }} />
      {item && (
        <article aria-live="polite">
          <small>BRANDON’S PUB {'name' in item ? ` / ${item.name}` : ''}</small>
          <h1>{item.section}</h1>
          <p>{item.body}</p>
          <button className="action" autoFocus onClick={() => go('Booth')}>
            ← Back to booth
          </button>
        </article>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
