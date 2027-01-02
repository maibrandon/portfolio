import { useRef, useState } from 'react'
import { MaiSleep } from './MaiSleep'
import { Specter } from './Specter'
import { GymComparison } from './GymComparison'
import { PubPreview } from './PubPreview'
import type { Story } from './stories'
// Demo chrome styles are owned here, not by the dartboard: Simplified
// Mode renders demos without loading the pub scene. See DEVELOPMENT.md.
import './projectTools.css'

const deck = [
  ['What does a stack remove first?', 'The last item added.'],
  ['What does a queue remove first?', 'The first item added.'],
]
function DeckDiagram({ queue, back }: { queue: boolean; back: boolean }) {
  return (
    <svg viewBox="0 0 112 80" width="112" height="80" aria-hidden="true">
      {['#396296', '#71a5c7', '#ffad44'].map((fill, i) => (
        <g
          key={fill}
          className={back && i === (queue ? 0 : 2) ? 'study-out' : undefined}
          transform={
            queue
              ? `translate(${23 + 33 * i} 38) scale(.56 1)`
              : `translate(56 ${54 - 13 * i})`
          }
        >
          <path fill={fill} d="M-27 0 0-12 27 0v9L0 21-27 9Z" />
          <path fill="#362136" opacity=".18" d="M-27 0 0 12v9L-27 9Z" />
          <path fill="#362136" opacity=".34" d="M27 0 0 12v9L27 9Z" />
          <path fill="none" stroke="white" opacity=".6" d="M-26 0 0 12 26 0" />
        </g>
      ))}
    </svg>
  )
}

function Study() {
  const [index, select] = useState(0)
  const [back, flip] = useState(false)
  const card = useRef<HTMLButtonElement>(null)
  const [editing, setEditing] = useState(false)
  function finishEdit() {
    setEditing(false)
    card.current?.focus({ preventScroll: true })
  }
  const [answers, edit] = useState(() => deck.map((card) => card[1]))
  return (
    <>
      <div className="study-source">
        <strong>Data structures.md</strong>
        <span aria-current={index === 0}>Stacks · push() and pop()</span>
        <span aria-current={index === 1}>Queues · enqueue() and dequeue()</span>
      </div>
      <div className="study-deck">
        <button
          ref={card}
          className="study-card"
          onClick={() => {
            setEditing(false)
            flip(!back)
          }}
        >
          <span className="study-meta">
            <span>{back ? '' : 'Data structures'}</span>
            <span>
              {index + 1} / {deck.length}
            </span>
          </span>
          <span className="study-face demo-lead" aria-live="polite">
            <span key={index + String(back)} className="reveal">
              <DeckDiagram queue={index === 1} back={back} />
              {back ? answers[index] || 'Add an answer' : deck[index][0]}
            </span>
          </span>
          <span className="study-flip">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 10a9 9 0 0 1 16-3l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 3l-2-3m0 6v-6h6" />
            </svg>
            {back ? 'Show question' : 'Reveal answer'}
          </span>
        </button>
        {back && !editing && (
          <button className="study-edit" onClick={() => setEditing(true)}>
            Edit answer
          </button>
        )}
        {back && editing && (
          <div className="study-answer">
            <input
              autoFocus
              aria-label="Edit answer"
              onKeyDown={(e) => {
                if (e.key === 'Enter') finishEdit()
              }}
              value={answers[index]}
              maxLength={56}
              onChange={(e) =>
                edit(answers.map((a, i) => (i === index ? e.target.value : a)))
              }
            />
            <button type="button" onClick={finishEdit}>
              Done
            </button>
          </div>
        )}
        <button
          className="study-reset"
          aria-label="Reset deck"
          title="Reset deck"
          onClick={() => {
            edit(deck.map((card) => card[1]))
            setEditing(false)
            select(0)
            flip(false)
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 4v6h6M3 10a9 9 0 1 1 1 7" />
          </svg>
        </button>
        <button
          className="study-next"
          aria-label={index ? 'Previous card' : 'Next card'}
          onClick={() => {
            setEditing(false)
            select(1 - index)
            flip(false)
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <path
              transform={index ? 'rotate(180 12 12)' : undefined}
              d="M4 12h16m-7-7 7 7-7 7"
            />
          </svg>
        </button>
      </div>
    </>
  )
}

const demos = { anki: Study, specter: Specter, pub: PubPreview, sleep: MaiSleep }
export function ProjectDemo({ demo }: { demo: NonNullable<Story['demo']> }) {
  if (demo === 'gyms') return <GymComparison />
  const Demo = demos[demo]
  return (
    <div
      className={`project-tool demo-${demo}`}
      onTouchStart={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key.startsWith('Arrow')) e.stopPropagation()
      }}
    >
      <Demo />
    </div>
  )
}
