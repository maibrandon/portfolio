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
import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { people, contact } from './world'
import './style.css'

function Navigation({ page, go }: { page: string; go: (p: string) => void }) {
  const [menu, set] = useState(false)
  return (
    <header className="flex items-center justify-between">
      <button className="brand" onClick={() => go('Home')}>
        <span>☾</span> Brandon Mai
      </button>
      <button
        className="toggle"
        aria-expanded={menu}
        onClick={() => set(!menu)}
      >
        Menu {menu ? '×' : '☰'}
      </button>
      <nav className={menu ? 'open' : ''}>
        {['Home', ...people.map((p) => p.section), 'Contact'].map((s) => (
          <button
            key={s}
            aria-current={s === page ? 'page' : undefined}
            onClick={() => {
              set(false)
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
          <small>THE NIGHT OWL {'name' in item ? ` / ${item.name}` : ''}</small>
          <h1>{item.section}</h1>
          <p>{item.body}</p>
          <button className="action" autoFocus onClick={() => go('Booth')}>
            ← Back to booth
          </button>
        </article>
      )}
      {page === 'Booth' && (
        <footer>
          <div className="mb-3">Choose a guest to explore</div>
          <button className="action" onClick={() => go('Home')}>
            ← Outside
          </button>
        </footer>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
