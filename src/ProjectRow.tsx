import { Children, useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export function ProjectRow({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null)
  const total = Children.count(children)
  const [range, setRange] = useState([1, 1])
  const [first, last] = range
  const start = first === 1
  const end = last === total
  useLayoutEffect(() => {
    const el = track.current!
    function update() {
      const card = el.firstElementChild
      if (!card) return
      const gap = parseFloat(getComputedStyle(el).columnGap)
      const stride = card.getBoundingClientRect().width + gap
      const count = Math.round((el.clientWidth + gap) / stride)
      const index = Math.max(0, Math.min(total - count, Math.round(el.scrollLeft / stride)))
      const last = Math.min(total, index + count)
      setRange(prev => prev[0] === index + 1 && prev[1] === last ? prev : [index + 1, last])
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    el.addEventListener('scroll', update)
    update()
    return () => {
      observer.disconnect()
      el.removeEventListener('scroll', update)
    }
  }, [total])
  function step(direction: number) {
    const el = track.current!
    const index = first - 1 + direction
    if (direction > 0 ? end : start) return
    const card = el.children[index]
    if (card) el.scrollBy({
      left: card.getBoundingClientRect().left - el.getBoundingClientRect().left,
    })
  }
  return (
    <>
      <div className="project-controls">
        <span role="status" aria-atomic="true">
          {first === last ? first : `${first}–${last}`} / {total}
        </span>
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
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || event.altKey || event.metaKey) return
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          step(event.key === 'ArrowRight' ? 1 : -1)
        }}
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
