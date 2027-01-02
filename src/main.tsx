import {
  readWorld,
  scene,
  transition,
  worldUrl,
  type WorldRoute,
} from './worldRoute'
import { SceneImportError, sceneFailure } from './sceneFailure'
import {
  useCallback,
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import { SectionLettering } from './SectionLettering'
import { QuickView, sections } from './QuickView'
import './quick.css'
import './editorial.css'
import { editionUrl } from './edition'
import { Playbook } from './Playbook'

import { lazy, Suspense, Component, type ReactNode } from 'react'
import { startIntro } from './intro'

// Legacy Contact links land on About, which now carries the social links.
function quickId(id: string) {
  return id.toLowerCase() === 'contact' ? 'about' : id
}
function currentWorld() {
  const route = readWorld(location.pathname, location.hash, history.state)
  // Keep legacy links working without adding a redirect to browser history.
  if (
    route.page !== route.origin &&
    (location.pathname !== '/pub' ||
      location.hash.slice(1).toLowerCase() !== route.page.toLowerCase())
  ) {
    const url = new URL(worldUrl(route), location.origin)
    url.search = location.search
    history.replaceState(route, '', url)
  }
  return route
}
const direct = location.pathname === '/quick'
const initialWorld = direct ? scene('Home') : currentWorld()
const skipIntro =
  direct || location.pathname === '/pub' || location.pathname === '/outside'
if (skipIntro) {
  document.getElementById('intro')?.remove()
  document.getElementById('startup-help')?.remove()
  document.getElementById('root')!.inert = false
}
if (direct && location.hash.slice(1).toLowerCase() === 'contact')
  history.replaceState(null, '', editionUrl('/quick#about'))
const intro = skipIntro ? null : startIntro()
const Stage = lazy(async () => {
  try {
    const { Stage } = await import('./Stage')
    return { default: Stage }
  } catch (cause) {
    throw new SceneImportError(cause)
  }
})
const build = import.meta.url.split('/').pop()?.split('?')[0]
class SceneBoundary extends Component<{ children: ReactNode }> {
  state = { failure: '' }
  static getDerivedStateFromError(error: unknown) {
    return { failure: sceneFailure(error) }
  }
  render() {
    const { failure } = this.state
    return failure ? (
      <div role="status" className="scene-recovery">
        <div>
          <p>
            {failure === 'download-404' || failure === 'download-410'
              ? 'A file for this scene is missing. Reload to get the latest version.'
              : 'The pub couldn’t load in 3D.'}
          </p>
          <p>You can still browse every section in Simplified Mode.</p>
          <button onClick={() => location.reload()}>Reload the pub</button>
          <small className="block opacity-75">
            Reference {failure} · {build}
          </small>
        </div>
      </div>
    ) : (
      this.props.children
    )
  }
}
const desktop = matchMedia(
  '(min-width: 1024px) and (min-height: 611px) and (orientation: landscape)',
)
function SectionNavigation({
  reading,
  page,
  go,
}: {
  reading: boolean
  page: string
  go: (p: string) => void
}) {
  const [wide, setWide] = useState(desktop.matches)
  useLayoutEffect(() => {
    const book = reading && document.querySelector('.playbook')
    function measure() {
      setWide(
        desktop.matches &&
          (!book ||
            window.innerWidth - book.getBoundingClientRect().right >= 170),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    if (book) observer.observe(book)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [reading, page])
  useEffect(() => {
    function resize() {
      set(false)
    }
    desktop.addEventListener('change', resize)
    return () => desktop.removeEventListener('change', resize)
  }, [])
  const [menu, set] = useState(false)
  const root = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const previous = useRef(page)
  const restoreFocus = useRef(false)
  useEffect(() => {
    // Escape can close a pointer-opened book without starting keyboard navigation.
    function key(event: KeyboardEvent) {
      if (event.key === 'Tab') restoreFocus.current = true
    }
    function pointer() {
      restoreFocus.current = false
    }
    function activate(event: MouseEvent) {
      // Keyboard and assistive technology activations have no click count.
      if (event.detail === 0) restoreFocus.current = true
    }
    window.addEventListener('keydown', key, true)
    window.addEventListener('pointerdown', pointer, true)
    window.addEventListener('click', activate, true)
    return () => {
      window.removeEventListener('keydown', key, true)
      window.removeEventListener('pointerdown', pointer, true)
      window.removeEventListener('click', activate, true)
    }
  }, [])
  useLayoutEffect(() => {
    const last = previous.current
    previous.current = page
    if (
      (page !== 'Booth' && page !== 'Home') ||
      !sections.some((entry) => entry.section === last)
    )
      return
    // Opening a book can collapse the rail. Wait for the layout measurement
    // on close, then focus the section that was open or the visible toggle.
    const frame = requestAnimationFrame(() => {
      if (!restoreFocus.current) return
      const control = toggle.current?.getClientRects().length
        ? toggle.current
        : root.current?.querySelector<HTMLButtonElement>(
            `button[data-section="${last}"]`,
          )
      control?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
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
    <header ref={root} className={wide ? 'rail' : undefined}>
      <button
        ref={toggle}
        aria-label={menu ? 'Close menu' : 'Menu'}
        className="toggle"
        aria-controls="portfolio"
        aria-expanded={menu}
        onClick={() => set(!menu)}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d={menu ? 'M4 4L16 16M4 16L16 4' : 'M2 4H18M2 10H14M2 16H18'} />
        </svg>
      </button>
      {menu && !wide && (
        <div
          aria-hidden="true"
          className="menu-backdrop"
          onClick={() => {
            set(false)
            toggle.current?.focus()
          }}
        />
      )}
      <nav id="portfolio" aria-label="Portfolio" hidden={!wide && !menu}>
        {['Home', ...sections.map((p) => p.section)].map((s) => (
          <button
            key={s}
            data-section={s}
            aria-current={
              (s === 'Home' ? page === 'Booth' : s === page)
                ? 'page'
                : undefined
            }
            onClick={() => {
              set(false)
              toggle.current?.focus()
              go(s)
            }}
          >
            <span className="sr-only">{s}</span>
            <SectionLettering section={s} />
            <i aria-hidden="true" />
          </button>
        ))}
      </nav>
    </header>
  )
}
function App() {
  const [world, setWorld] = useState(initialWorld)
  const { page, origin } = world
  const go = useCallback(
    (target: string) => {
      const next = transition(world, target)
      if (!next) return
      if (next.action === 'back') return history.back()
      if (next.action === 'push')
        history.pushState(next.route, '', editionUrl(worldUrl(next.route)))
      else
        history.replaceState(next.route, '', editionUrl(worldUrl(next.route)))
      setWorld(next.route)
    },
    [world],
  )
  const [holding, setHolding] = useState(false)
  const [quick, setQuick] = useState(direct)
  const [loaded, setLoaded] = useState(!direct)
  const [active, setActive] = useState(quickId(location.hash.slice(1)))
  const [destination, jump] = useState({ id: active, fromWorld: false })
  const saved = useRef({ id: '', offset: 0 })
  const item = sections.find((p) => p.section === page)
  function navigate(rawId: string, fromWorld = false) {
    const id = quickId(rawId)
    setActive(id)
    jump({ id, fromWorld })
  }
  function explore(route: WorldRoute) {
    setLoaded(true)
    setQuick(false)
    setWorld(route)
  }
  function leaveQuick(target: WorldRoute) {
    const route = { ...target, fromScene: false }
    history.pushState(route, '', editionUrl(worldUrl(route)))
    explore(route)
  }
  function openQuick(id: string) {
    const url = editionUrl('/quick' + (id ? '#' + id : ''))
    if (location.pathname + location.search + location.hash !== url)
      history.pushState(null, '', url)
    navigate(id, !quick)
    setQuick(true)
  }
  function switchMode() {
    if (quick) {
      const book = sections.find(
        (p) => p.section.toLowerCase() === active,
      )
      leaveQuick(
        book ? { ...scene('Booth'), page: book.section } : scene('Booth'),
      )
    } else {
      openQuick(item?.section.toLowerCase() ?? '')
    }
  }
  useEffect(() => {
    function restore() {
      intro?.dismiss()
      if (location.pathname === '/quick') {
        if (location.hash.slice(1).toLowerCase() === 'contact')
          history.replaceState(null, '', editionUrl('/quick#about'))
        navigate(location.hash.slice(1))
        setQuick(true)
      } else explore(currentWorld())
    }
    const choices = document.querySelector('#intro nav')
    function choose(e: Event) {
      if (!(e instanceof MouseEvent) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = e.target instanceof Element && e.target.closest('a')
      if (!link) return
      e.preventDefault()
      const simple = link.id === 'intro-quick'
      history.replaceState(null, '', editionUrl(simple ? '/quick' : '/outside'))
      intro?.dismiss()
      if (simple) {
        navigate('')
        setQuick(true)
      } else if (e.detail === 0) {
        document.querySelector<HTMLElement>('main .mode-switch')?.focus()
      }
    }
    choices?.addEventListener('click', choose)
    window.addEventListener('popstate', restore)
    return () => {
      window.removeEventListener('popstate', restore)
      choices?.removeEventListener('click', choose)
    }
  }, [])
  useEffect(() => {
    if (quick) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') go(item ? origin : 'Home')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [item, quick, go, origin])
  return (
    <main className={quick ? 'is-quick' : ''}>
      <SectionNavigation
        reading={!quick && !!item}
        page={
          quick
            ? (sections.find((p) => p.section.toLowerCase() === active)
                ?.section ?? 'Booth')
            : page
        }
        go={(section) => {
          // Navigation preserves the visitor's mode; only the mode
          // switch changes worlds. Home immersive is the booth, in
          // front of the characters — the same entry as Go inside.
          if (!quick) return go(section === 'Home' ? 'Booth' : section)
          // Explicit menu jumps always start at the section heading.
          saved.current = { id: '', offset: 0 }
          openQuick(section === 'Home' ? '' : section.toLowerCase())
        }}
      />
      {loaded && (
        <div className="world" inert={quick}>
          <SceneBoundary>
            <Suspense
              fallback={
                <div role="status" className="pt-32 text-center">
                  Lighting the pub…
                </div>
              }
            >
              <Stage
                paused={quick || holding}
                onReady={() => intro?.ready(setHolding)}
                {...{ page, go }}
              />
            </Suspense>
          </SceneBoundary>

          {item && (
            <Playbook
              paused={quick}
              key={item.section}
              item={item}
              backLabel={origin === 'Home' ? 'Back to street' : 'Back to booth'}
              back={() => go(origin)}
            />
          )}
        </div>
      )}
      {quick && (
        <QuickView
          destination={destination}
          saved={saved}
          onActive={setActive}
        />
      )}
      <button className="mode-switch" onClick={switchMode}>
        {quick ? 'Explore Pub' : 'Simplified Mode'}
      </button>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
