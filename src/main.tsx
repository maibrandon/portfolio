import { lazy, Suspense, Component, type ReactNode } from 'react'
import { startIntro } from './intro'
const reveal = startIntro()
const Stage = lazy(() =>
  import('./Stage').then(({ Stage }) => ({ default: Stage })),
)
class SceneBoundary extends Component<{ children: ReactNode }> {
  componentDidCatch() {
    reveal()
  }
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div role="status" className="pt-32 text-center">
        The pub couldn’t load in 3D. You can still explore Brandon’s portfolio
        from the menu.
      </div>
    ) : (
      this.props.children
    )
  }
}
import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { people, contact } from './world'
import './style.css'
import { LinkArrow } from './LinkArrow'
import { Playbook } from './Playbook'

function Navigation({ page, go }: { page: string; go: (p: string) => void }) {
  const [menu, set] = useState(false)
  const root = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const previous = useRef(page)
  useLayoutEffect(() => {
    if (page === 'Booth' && previous.current !== 'Home') {
      toggle.current?.focus({ preventScroll: true })
    }
    previous.current = page
  }, [page])
  useEffect(() => {
    if (!menu) return
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) set(false)
    }
    const menuKey = (e: KeyboardEvent) => {
      // The scene listens on window. Keep native menu scrolling available.
      if (e.key.startsWith('Arrow')) {
        e.stopPropagation()
        return
      }
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      set(false)
      toggle.current?.focus()
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('focusin', outside)
    window.addEventListener('keydown', menuKey, true)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('focusin', outside)
      window.removeEventListener('keydown', menuKey, true)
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
            {s === 'Contact' && <LinkArrow />}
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
          fallback={
            <div role="status" className="pt-32 text-center">
              Lighting the pub…
            </div>
          }
        >
          <Stage onReady={reveal} {...{ page, go }} />
        </Suspense>
      </SceneBoundary>
      <Navigation {...{ page, go }} />
      {item && (
        <Playbook key={item.section} item={item} back={() => go('Booth')} />
      )}
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
