import { useRef, useLayoutEffect } from 'react'
import { people, type Person, type contact } from './world'
import './playbook.css'

export function Playbook({
  item,
  back,
}: {
  item: Person | typeof contact
  back: () => void
}) {
  const title = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    title.current?.focus({ preventScroll: true })
  }, [item])
  const index = people.findIndex((p) => p.section === item.section)
  return (
    <article className="playbook" aria-labelledby="chapter-title">
      <div
        className="leaf"
        tabIndex={0}
        role="region"
        aria-label="Playbook page"
      >
        <div className="running-title">The Playbook</div>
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
          <h1 id="chapter-title" tabIndex={-1} ref={title}>
            {item.section}
          </h1>
          <span>{'name' in item ? item.name : 'Brandon Mai'}</span>
        </div>
        <p>{item.body}</p>
        <div className="folio" aria-hidden="true">
          {['I', 'II', 'III', 'IV', 'V'][index] ?? 'VI'}
        </div>
        <button onClick={back}>← Back to booth</button>
      </div>
    </article>
  )
}
