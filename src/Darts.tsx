import { useState } from 'react'
import { scoreDart, segments } from './projectTools'
import './projectTools.css'

const flights = ['#b5273a', '#186d70', '#3b529f']
const centre = { x: 0, y: 0 }
type Hit = typeof centre

function Board() {
  return (
    <g>
      <circle r="91" fill="#fae9c6" stroke="#ae7331" strokeWidth="2" />
      {segments.map((number, i) => (
        <g key={number} transform={`rotate(${i * 18})`}>
          {i % 2 === 0 && (
            <path
              d="M0 0 L-14.08 -88.89 A90 90 0 0 1 14.08 -88.89Z"
              fill="#232942"
            />
          )}
          {[51.5, 85.5].map((r) => (
            <path
              key={r}
              d={`M${-r * Math.sin(Math.PI / 20)} ${-r * Math.cos(Math.PI / 20)} A${r} ${r} 0 0 1 ${r * Math.sin(Math.PI / 20)} ${-r * Math.cos(Math.PI / 20)}`}
              fill="none"
              stroke={i % 2 ? '#19867e' : '#cd3440'}
              strokeWidth="9"
            />
          ))}
          <text
            textAnchor="middle"
            dominantBaseline="central"
            y="-102"
            transform={`rotate(${-i * 18} 0 -102)`}
            fill="#592219"
            fontSize="12"
          >
            {number}
          </text>
        </g>
      ))}
      <circle r="11" fill="#dca24a" />
      <circle r="5" fill="#bb2437" />
    </g>
  )
}
export function Darts() {
  const [hits, setHits] = useState<Hit[]>([])
  const [aim, setAim] = useState(centre)
  const scores = hits.map(({ x, y }) => scoreDart(x, y))
  const total = scores.reduce((a, b) => a + b, 0)
  const done = hits.length === 3
  return (
    <div className="dart-round">
      <button
        type="button"
        className="dart-board"
        aria-label={
          done
            ? 'Round complete'
            : `Throw dart ${hits.length + 1}. Arrow keys to aim, Enter to throw. Aim worth ${scoreDart(aim.x, aim.y)}`
        }
        aria-disabled={done}
        onKeyDown={(e) => {
          if (done || !e.key.startsWith('Arrow')) return
          e.preventDefault()
          e.stopPropagation()
          const step = e.shiftKey ? 10 : 3
          const clamp = (n: number) => Math.max(-90, Math.min(90, n))
          setAim(({ x, y }) => ({
            x: clamp(
              x +
                (e.key === 'ArrowRight'
                  ? step
                  : e.key === 'ArrowLeft'
                    ? -step
                    : 0),
            ),
            y: clamp(
              y +
                (e.key === 'ArrowDown'
                  ? step
                  : e.key === 'ArrowUp'
                    ? -step
                    : 0),
            ),
          }))
        }}
        onClick={(e) => {
          if (done) return
          const rect = e.currentTarget.getBoundingClientRect()
          const hit = e.detail
            ? {
                x: ((e.clientX - rect.left) * 224) / rect.width - 112,
                y: ((e.clientY - rect.top) * 224) / rect.height - 112,
              }
            : aim
          setHits([...hits, hit])
        }}
      >
        <svg viewBox="-112 -112 224 224" aria-hidden="true">
          <Board />
          {hits.map(({ x, y }, i) => (
            <g transform={`translate(${x} ${y})`} key={i}>
              <g className="dart-pin" transform={`rotate(${(i - 1) * 25})`}>
                <path d="M0 0l-11 -18" stroke="#fff6d6" strokeWidth="3" />
                <path d="M0 0l-11 -18" stroke="#38261c" strokeWidth="1.4" />
                <path
                  d="M-7 -12l-9 -3 -1 -11 10 6Z"
                  stroke="#fff3cd"
                  fill={flights[i]}
                />
              </g>
            </g>
          ))}
          {!done && (
            <circle
              className="dart-aim"
              cx={aim.x}
              cy={aim.y}
              r="6"
              fill="none"
              stroke="#fff"
              strokeWidth="2"
            />
          )}
        </svg>
      </button>
      <div>
        <div className="demo-lead" role="status">
          {total} {total === 1 ? 'point' : 'points'}
          <br />
          <span className="dart-hits">
            {flights.map((color, i) => (
              <span
                key={color}
                className={i < hits.length ? 'scored' : undefined}
                style={{ backgroundColor: i < hits.length ? color : undefined }}
              >
                {scores[i] ?? '–'}
              </span>
            ))}
          </span>
        </div>
        <div className="dart-help">
          {done ? (
            'Round complete.'
          ) : (
            <>
              <span className="tap-help">Tap the board to throw.</span>
              <span className="key-help">Aim with arrows. Enter throws.</span>
            </>
          )}
        </div>
        <button
          className="ink"
          disabled={!hits.length && !aim.x && !aim.y}
          onClick={() => {
            setHits([])
            setAim(centre)
          }}
        >
          New round
        </button>
      </div>
    </div>
  )
}
