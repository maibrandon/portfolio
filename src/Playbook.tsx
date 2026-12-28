import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Person, contact } from './world'
import './playbook.css'

type Book = Person | typeof contact
const single = matchMedia('(orientation:portrait), (max-width: 639px)')
function subscribe(update: () => void) {
  single.addEventListener('change', update)
  return () => single.removeEventListener('change', update)
}

// A small printer's ornament inspired by the umbrella at the pub door.
function Umbrella() {
  return (
    <svg
      className="umbrella"
      viewBox="0 0 160 102"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(18 80 50)">
        <path d="M80 9V81a8 8 0 1 1-16 0" strokeWidth="3" />
        <path
          fill="#d99b21"
          d="M31 53Q39 16 80 14Q121 16 129 53Q117 43 105 53Q92 43 80 53Q68 43 55 53Q43 43 31 53Z"
        />
        <path
          fill="#ffdc61"
          d="M55 53Q57 25 80 14Q103 25 105 53Q92 43 80 53Q68 43 55 53Z"
        />
        <path
          d="M80 14V53M38 42Q52 20 76 17M84 17Q100 23 102 47"
          strokeWidth="1"
        />
      </g>
      <path d="M18 62h26m-15 5h10m76 1h30m-24 5h12M38 28v10m-5-5h10m86-17v10m-5-5h10" />
    </svg>
  )
}
function Leaf({ item, page }: { item: Book; page: number }) {
  const entries = item.pages[page - 1]
  return (
    <section className="leaf" aria-label={'Page ' + (page + 1)}>
      <div className="running-title">
        {page === 0 ? 'The Playbook' : item.section}
      </div>
      <div className="paper-text" tabIndex={0}>
        {page === 0 ? (
          <div className="title-page">
            <div className="plate">
              <svg
                aria-hidden="true"
                viewBox="0 0 320 120"
                preserveAspectRatio="none"
                fill="none"
                stroke="currentColor"
              >
                <path
                  strokeWidth="1.6"
                  d="M16 2H304V14H318V106H304V118H16V106H2V14H16Z"
                />
                <path
                  strokeWidth=".65"
                  d="M20 6H300V18H314V102H300V114H20V102H6V18H20Z"
                />
              </svg>
              <h1>{item.section}</h1>
              <span>
                {'name' in item ? 'with ' + item.name : 'Brandon Mai'}
              </span>
            </div>
            <Umbrella />
          </div>
        ) : (
          entries?.map((entry) => (
            <div className="entry" key={entry.title}>
              <h2>{entry.title}</h2>
              <p>{entry.body}</p>
            </div>
          ))
        )}
      </div>
      <div className="folio" aria-hidden="true">
        {entries || !page ? page + 1 : '✦'}
      </div>
    </section>
  )
}

export function Playbook({ item, back }: { item: Book; back: () => void }) {
  const portrait = useSyncExternalStore(subscribe, () => single.matches)
  const step = portrait ? 1 : 2
  const [cursor, setCursor] = useState(0)
  const [previous, setPrevious] = useState<number | null>(null)
  // Keep the same leaf in view when a phone rotates mid-book.
  const first = cursor - (cursor % step)
  const total = item.pages.length + 1
  const book = useRef<HTMLElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  function flip(direction: number) {
    const next = first + direction * step
    if (next < 0 || next >= total) return
    setPrevious(
      matchMedia('(prefers-reduced-motion: reduce)').matches ? null : first,
    )
    setCursor(next)
    book.current?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    setPrevious(null)
    book.current?.focus({ preventScroll: true })
  }, [portrait])
  const forward = previous !== null && previous < first
  return (
    <div className="reading">
      <button className="return" onClick={back}>
        ← Back to booth
      </button>
      <article
        className="playbook"
        ref={book}
        tabIndex={-1}
        aria-label={item.section + ' · The Playbook'}
        onKeyDown={(e) => {
          if (e.altKey || e.metaKey || e.ctrlKey) return
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault()
            flip(e.key === 'ArrowRight' ? 1 : -1)
          }
        }}
        onTouchStart={(e) => {
          const t = e.touches[0]
          swipe.current =
            e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchCancel={() => (swipe.current = null)}
        onTouchEnd={(e) => {
          const start = swipe.current
          swipe.current = null
          if (!start) return
          const dx = e.changedTouches[0].clientX - start.x,
            dy = e.changedTouches[0].clientY - start.y
          if (
            Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6) &&
            !window.getSelection()?.toString()
          )
            flip(dx < 0 ? 1 : -1)
        }}
      >
        <div className={'spread' + (portrait ? ' single' : '')}>
          <Leaf key={first} item={item} page={first} />
          {!portrait && <Leaf key={first + 1} item={item} page={first + 1} />}
          {previous !== null && !portrait && (
            <div
              inert
              aria-hidden="true"
              className={'under-page ' + (forward ? 'left-page' : 'right-page')}
            >
              <Leaf item={item} page={previous + (forward ? 0 : 1)} />
            </div>
          )}
          {previous !== null && (
            <div
              key={'turn' + first}
              aria-hidden="true"
              inert
              className={'turn ' + (forward ? 'forward' : 'reverse')}
              onAnimationEnd={(event) => {
                if (event.animationName === 'flip') setPrevious(null)
              }}
            >
              <Leaf item={item} page={previous + (forward ? step - 1 : 0)} />
              {!portrait && (
                <Leaf item={item} page={first + (forward ? 0 : 1)} />
              )}
            </div>
          )}
          {first > 0 && (
            <button
              className="prev corner"
              aria-label="Previous page"
              onClick={() => flip(-1)}
            >
              ←
            </button>
          )}
          {first + step < total && (
            <button
              className="next corner"
              aria-label="Next page"
              onClick={() => flip(1)}
            >
              {portrait && first === 0 && <span>Read </span>}→
            </button>
          )}
        </div>
        <span className="sr-only" role="status">
          Page {first + 1}
          {step === 2 && first + 1 < total ? ' and ' + (first + 2) : ''} of{' '}
          {total}
        </span>
      </article>
    </div>
  )
}
