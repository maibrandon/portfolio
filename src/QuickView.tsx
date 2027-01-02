import { editionUrl, poster } from './edition'
import { CopyEmail } from './CopyEmail'
import { useLayoutEffect, useRef, type RefObject } from 'react'
import { readingPosition } from './readingPosition'
import { people, contact } from './world'
import { profiles } from './stories'
import { ExperienceEntry, StoryEntry, Umbrella } from './Playbook'

export const sections = [
  'Experience',
  'Projects',
  'Leadership',
  'Interests',
  'About',
  'Contact',
].map((name) => [...people, contact].find((p) => p.section === name)!)

function Profiles() {
  return (
    <div className="profiles">
      <a href={profiles.github}>GitHub</a>
      <a href={profiles.linkedin}>LinkedIn</a>
      <a href={profiles.x}>X</a>
      <CopyEmail />
    </div>
  )
}

export function QuickView({
  destination,
  saved,
  onActive,
}: {
  destination: { id: string; fromWorld: boolean }
  saved: RefObject<{ id: string; offset: number }>
  onActive: (id: string) => void
}) {
  const scroll = useRef<HTMLDivElement>(null)
  const initial = useRef(true)
  useLayoutEffect(() => {
    const root = scroll.current!
    const entries = Array.from(root.querySelectorAll('section'))
    const target = entries.find((el) => el.id === destination.id)
    const restore = initial.current && saved.current.id === destination.id
    const top = (target?.offsetTop ?? 0) + (restore ? saved.current.offset : 0)
    const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches
    const preview =
      motion && destination.fromWorld && destination.id === 'contact'
    const smooth = motion && !initial.current
    initial.current = false
    let frame = 0
    if (preview && target) {
      // Let the header appear during the fade, then sweep to Contact at a
      // fixed duration regardless of document length or screen size.
      const start = performance.now() + 180
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / 520))
        root.scrollTop = target.offsetTop * t * t * (3 - 2 * t)
        frame = t < 1 ? requestAnimationFrame(step) : 0
        if (!frame) {
          jumping = true
          update()
        }
      }
      frame = requestAnimationFrame(step)
    } else {
      root.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })
    }
    ;(target ?? root).focus({ preventScroll: true })
    let current = destination.id
    let jumping = smooth
    // Cache the old layout so a resize can recover the reader's position
    // even if the browser has already clamped scrollTop to a shorter page.
    const markers = Array.from(
      root.querySelectorAll<HTMLElement>('section, article'),
    )
    const measure = () => [
      0,
      ...markers.map((el) => el.offsetTop),
      root.scrollHeight,
    ]
    let offsets = measure()
    let width = root.clientWidth
    let position = root.scrollTop
    function update() {
      if (frame) return
      if (width !== root.clientWidth || offsets.at(-1) !== root.scrollHeight) {
        const next = measure()
        root.scrollTo({
          top: jumping
            ? (target?.offsetTop ?? 0)
            : readingPosition(offsets, next, position),
          behavior: 'instant',
        })
        jumping = false
        offsets = next
        width = root.clientWidth
      }
      position = root.scrollTop
      // During a smooth jump, leave the requested anchor intact until arrival.
      if (smooth && Math.abs(root.scrollTop - top) > 1 && jumping) return
      jumping = false
      const edge =
        root.scrollTop === 0 ? 0 : root.scrollTop + root.clientHeight * 0.23
      const id = entries.filter((el) => el.offsetTop <= edge).at(-1)?.id ?? ''
      if (current === id) return
      current = id
      onActive(id)
      history.replaceState(
        null,
        '',
        editionUrl('/quick' + (id ? '#' + id : '')),
      )
    }
    function settle() {
      jumping = false
      update()
    }
    function interrupt() {
      cancelAnimationFrame(frame)
      frame = 0
      settle()
    }
    const observer = new ResizeObserver(update)
    observer.observe(root)
    observer.observe(root.firstElementChild!)
    root.addEventListener('scroll', update)
    root.addEventListener('scrollend', settle)
    root.addEventListener('wheel', interrupt)
    root.addEventListener('touchstart', interrupt)
    root.addEventListener('keydown', interrupt)
    update()
    return () => {
      cancelAnimationFrame(frame)
      root.removeEventListener('keydown', interrupt)
      const start = entries.find((el) => el.id === current)?.offsetTop ?? 0
      saved.current = {
        id: current,
        offset: frame ? 0 : root.scrollTop - start,
      }
      observer.disconnect()
      root.removeEventListener('scroll', update)
      root.removeEventListener('scrollend', settle)
      root.removeEventListener('wheel', interrupt)
      root.removeEventListener('touchstart', interrupt)
    }
  }, [destination, saved, onActive])
  return (
    <div
      ref={scroll}
      className={poster ? 'quick poster' : 'quick dundas'}
      tabIndex={-1}
      aria-label="Simplified Mode"
      role="region"
    >
      <div className="column">
        <div className="identity">
          <div className="signature" aria-hidden="true">
            {!poster && <img src="/dundas.svg" alt="" />}
            <Umbrella />
          </div>
          <h1>Brandon Mai</h1>
          <p>Software Engineer · Toronto, Canada</p>
          <div className="employers">
            <img src="/experience/shopify.png" alt="Shopify" />
            <img src="/experience/thescore.png" alt="theScore" />
          </div>
          <Profiles />
        </div>
        {sections.map(({ section, pages }) => (
          <section
            key={section}
            id={section.toLowerCase()}
            tabIndex={-1}
            aria-label={section}
          >
            <h2>{section}</h2>
            {pages.flat().map((entry) => (
              <article key={entry.title ?? section}>
                {'company' in entry ? (
                  <ExperienceEntry role={entry} />
                ) : (
                  <StoryEntry story={entry} />
                )}
              </article>
            ))}
            {section === 'Contact' && (
              <>
                <Profiles />
                <img className="horn" src="/blue-horn.svg" alt="" />
              </>
            )}
          </section>
        ))}
      </div>
    </div>
  )
}
