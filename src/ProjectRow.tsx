import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export function ProjectRow({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const [start, setStart] = useState(true)
  const [end, setEnd] = useState(false)
  useLayoutEffect(() => {
    const el = track.current!
    function update() {
      setStart(el.scrollLeft < 2)
      setEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 2)
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener('scroll', update)
    update()
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [])
  function step(direction: number) {
    const el = track.current!
    const positions = Array.from(
      el.children,
      (card) =>
        card.getBoundingClientRect().left - el.getBoundingClientRect().left,
    )
    const distance =
      direction > 0
        ? positions.find((x) => x > 2)
        : positions.reverse().find((x) => x < -2)
    if (distance !== undefined) el.scrollBy({ left: distance })
  }
  return (
    <>
      <div className="project-controls">
        {[-1, 1].map((dir) => (
          <button
            key={dir}
            aria-label={dir < 0 ? 'Previous project' : 'Next project'}
            aria-controls="project-track"
            aria-disabled={dir < 0 ? start : end}
            onClick={() => step(dir)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path
                transform={dir < 0 ? 'rotate(180 12 12)' : undefined}
                d="M3 12h18m-7-7 7 7-7 7"
              />
            </svg>
          </button>
        ))}
      </div>
      <div
        id="project-track"
        ref={track}
        role="group"
        aria-label="Project gallery"
        onFocus={(e) => {
          const card = e.target.closest('article')
          if (!card) return
          const bounds = card.getBoundingClientRect(),
            row = e.currentTarget.getBoundingClientRect()
          if (bounds.left < row.left - 1 || bounds.right > row.right + 1)
            e.currentTarget.scrollBy({
              left: bounds.left - row.left,
              behavior: 'instant',
            })
        }}
      >
        {children}
      </div>
    </>
  )
}
