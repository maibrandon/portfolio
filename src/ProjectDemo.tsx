import { useState } from 'react'
import { Darts } from './Darts'
import { GymComparison } from './GymComparison'
import { sleepTime, targetMinutes } from './projectTools'
import type { Story } from './stories'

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
          transform={queue
            ? `translate(${23 + 33 * i} 38) scale(.56 1)`
            : `translate(56 ${54 - 13 * i})`}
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
  const [answers, edit] = useState(() => deck.map((card) => card[1]))
  return (
    <div className="study-deck">
      <button className="study-card" onClick={() => flip(!back)}>
        <span className="study-meta">
          <span>Data structures</span>
          <span>{index + 1} / {deck.length}</span>
        </span>
        <span className="study-face demo-lead" aria-live="polite">
          <span key={index + String(back)} className="reveal">
            <DeckDiagram queue={index === 1} back={back} />
            {back ? answers[index] || 'Add an answer below' : deck[index][0]}
          </span>
        </span>
        <span className="study-flip">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 10a9 9 0 0 1 16-3l2 3m0-6v6h-6M21 14a9 9 0 0 1-16 3l-2-3m0 6v-6h6" />
          </svg>
          {back ? 'Show question' : 'Reveal answer'}
        </span>
      </button>
      {back && (
        <label className="study-answer">
          Edit answer
          <input
            value={answers[index]}
            maxLength={56}
            onChange={(e) =>
              edit(answers.map((a, i) => (i === index ? e.target.value : a)))
            }
          />
        </label>
      )}
      <button
        className="study-reset"
        aria-label="Reset deck"
        title="Reset deck"
        onClick={() => {
          edit(deck.map((card) => card[1]))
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
          select(1 - index)
          flip(false)
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path transform={index ? 'rotate(180 12 12)' : undefined} d="M4 12h16m-7-7 7 7-7 7" />
        </svg>
      </button>
    </div>
  )
}

const files = [
  {
    name: 'Crosswalk',
    message:
      '“A car turned into the crosswalk at 6 PM. A nearby café has a camera.”',
    items: ['Café footage', 'Intersection photos', 'Witness details'],
  },
  {
    name: 'Store entrance',
    message:
      '“I slipped near the entrance after lunch. A cashier helped me up.”',
    items: ['Entrance footage', 'Cashier statement', 'Incident report'],
  },
]
function Specter() {
  const [index, select] = useState(0)
  const [checked, update] = useState<string[]>([])
  const file = files[index]
  const count = file.items.filter((i) => checked.includes(i)).length
  return (
    <>
      <div className="demo-row">
        {files.map(({ name }, i) => (
          <button
            key={name}
            className="ink"
            aria-pressed={index === i}
            onClick={() => select(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="case-file">
        <div className="case-note reveal" key={index}>
          <svg width="58" height="48" viewBox="0 0 58 48" aria-hidden="true">
            <path fill="#b75631" d="M3 39V8q0-4 4-4h14l6 6h21q4 0 4 4v25Z" />
            <g transform="rotate(-7 29 23)">
              <rect x="11" y="4" width="34" height="36" rx="2" fill="#fffdf4" stroke="#c99252" />
              <path stroke="#aa6746" d="M16 10h14m-14 5h24m-24 5h20" />
            </g>
            <path fill="#efac48" d="M3 41l4-18q1-3 4-3h42q3 0 2 4l-4 17q-1 3-4 3H6q-4 0-3-3Z" />
            <path stroke="#fff5d0" strokeWidth="3" d="M13 28h11" />
          </svg>
          {file.message}
        </div>
        <div>
          <div className="demo-lead" role="status">
            Evidence · {count} of {file.items.length}
          </div>
          <div className="case-progress" aria-hidden="true">
            <span style={{ width: (count / file.items.length) * 100 + '%' }} />
          </div>
          {file.items.map((item) => (
            <label className="evidence" key={item}>
              <input
                type="checkbox"
                checked={checked.includes(item)}
                onChange={(e) =>
                  update(
                    e.target.checked
                      ? [...checked, item]
                      : checked.filter((i) => i !== item),
                  )
                }
              />
              {item}
            </label>
          ))}
        </div>
      </div>
    </>
  )
}

function Sleep() {
  const [wake, setWake] = useState(true)
  const [time, setTime] = useState('07:00')
  const [cycles, setCycles] = useState(5)
  const target = targetMinutes(time, cycles, wake)
  const night = target < 360 || target >= 1080
  // Matrix interpolation follows the shorter arc across twelve o’clock.
  function hand(degrees: number) {
    const radians = (degrees * Math.PI) / 180
    const s = Math.sin(radians),
      c = Math.cos(radians)
    return { transform: `matrix(${c},${s},${-s},${c},0,0)` }
  }
  return (
    <>
      <div className="sleep-settings">
        <div className="demo-row">
          {['Wake up at', 'Go to bed at'].map((name, i) => (
            <button
              className="ink"
              key={name}
              aria-pressed={wake === (i === 0)}
              onClick={() => setWake(i === 0)}
            >
              {name}
            </button>
          ))}
        </div>
        <input
          aria-label={wake ? 'Wake time' : 'Bedtime'}
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>
      <div role="status" className="sleep-result">
        <svg
          aria-hidden="true"
          viewBox="0 0 64 64"
          fill="none"
          stroke={night ? '#fff2cd' : '#473057'}
          strokeLinecap="round"
        >
          <circle
            cx="32"
            cy="32"
            r="30"
            fill={night ? '#282754' : '#ffe4a2'}
            stroke="#bd8038"
            strokeWidth="2"
          />
          {night ? (
            <path d="M34 11a5 5 0 1 0 4 7 6 6 0 0 1-4-7Z" fill="#ffcd65" stroke="none" />
          ) : (
            <circle cx="32" cy="16" r="4" fill="#eb8329" stroke="none" />
          )}
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} transform={`rotate(${i * 30} 32 32)`} d="M32 5v3" />
          ))}
          {time && (
            <g strokeWidth="2">
              <path d="M32 32V17" strokeWidth="3" style={hand(target * 0.5)} />
              <path
                d="M32 32V10"
                stroke={night ? '#ffd45b' : '#ac3723'}
                style={hand(target * 6)}
              />
              <circle cx="32" cy="32" r="2" fill="#db783d" strokeWidth="1" />
            </g>
          )}
        </svg>
        <div>
          <div className="demo-lead">
            {time
              ? (wake ? 'Bedtime · ' : 'Alarm · ') +
                sleepTime(time, cycles, wake)
              : 'Choose a time'}
          </div>
          {cycles * 1.5} hours + 15 min to fall asleep
        </div>
      </div>
      <div className="demo-row">
        {[4, 5, 6].map((n) => (
          <button
            className="ink"
            key={n}
            aria-pressed={cycles === n}
            onClick={() => setCycles(n)}
          >
            {n} cycles
          </button>
        ))}
      </div>
    </>
  )
}
const demos = { anki: Study, specter: Specter, pub: Darts, sleep: Sleep }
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
