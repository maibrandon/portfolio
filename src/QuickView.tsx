import { useLayoutEffect, useRef, type RefObject } from 'react'
import { people, contact } from './world'
import { profiles } from './stories'
import { ExperienceEntry, StoryEntry, Umbrella } from './Playbook'

export const sections = [
  'About',
  'Experience',
  'Projects',
  'Leadership',
  'Interests',
  'Contact',
].map((name) => [...people, contact].find((p) => p.section === name)!)

function Profiles() {
  return (
    <div className="profiles">
      <a href={profiles.github}>GitHub</a>
      <a href={profiles.linkedin}>LinkedIn</a>
      <a href={profiles.x}>X</a>
    </div>
  )
}

export function QuickView({
  destination,
  saved,
  onActive,
}: {
  destination: { id: string }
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
    const smooth =
      !initial.current &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    initial.current = false
    root.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })
    ;(target ?? root).focus({ preventScroll: true })
    let current = destination.id
    function update() {
      // During a smooth jump, leave the requested anchor intact until arrival.
      if (smooth && Math.abs(root.scrollTop - top) > 1 && jumping) return
      jumping = false
      const edge = root.scrollTop + root.clientHeight * 0.23
      const id = entries.filter((el) => el.offsetTop <= edge).at(-1)?.id ?? ''
      if (current === id) return
      current = id
      onActive(id)
      history.replaceState(null, '', '/quick' + (id ? '#' + id : ''))
    }
    let jumping = smooth
    function settle() {
      jumping = false
      update()
    }
    const observer = new IntersectionObserver(update, {
      root,
      rootMargin: '0px 0px -1px 0px',
    })
    entries.forEach((entry) => observer.observe(entry))
    root.addEventListener('scroll', update)
    root.addEventListener('scrollend', settle)
    root.addEventListener('wheel', settle)
    root.addEventListener('touchstart', settle)
    update()
    return () => {
      const start = entries.find((el) => el.id === current)?.offsetTop ?? 0
      saved.current = { id: current, offset: root.scrollTop - start }
      observer.disconnect()
      root.removeEventListener('scroll', update)
      root.removeEventListener('scrollend', settle)
      root.removeEventListener('wheel', settle)
      root.removeEventListener('touchstart', settle)
    }
  }, [destination, saved, onActive])
  return (
    <div
      ref={scroll}
      className="quick"
      tabIndex={-1}
      aria-label="Simplified Mode"
      role="region"
    >
      <div className="column">
        <div className="identity">
          <Umbrella />
          <h1>Brandon Mai</h1>
          <p>Software Engineer · Toronto, Canada</p>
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
