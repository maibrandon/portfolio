import { useState } from 'react'
import { TimeControl } from './TimeControl'
import { sleepOptions } from './projectTools'
import './maiSleep.css'

const clock = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})
const modes = { wake: 'Wake up at', sleep: 'Sleep at' }
type Mode = 'now' | keyof typeof modes

function localTime(value: string) {
  const [h, m] = value.split(':').map(Number)
  const date = new Date()
  date.setHours(h, m, 0, 0)
  return date
}

export function MaiSleep() {
  const [mode, choose] = useState<Mode>('now')
  const [now, refresh] = useState(() => new Date())
  const [times, setTimes] = useState({ wake: '08:00', sleep: '23:00' })
  const start = mode === 'now' ? now : localTime(times[mode])
  const options = sleepOptions(start, mode === 'wake')
  return (
    <div
      className="mai-sleep"
      role="group"
      aria-label="Mai Sleep cycle calculator"
    >
      <div className="mai-title">
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z" />
          <path
            d="m18 2 1.2 3.8L23 7l-3.8 1.2L18 12l-1.2-3.8L13 7l3.8-1.2Z"
            fill="currentColor"
            stroke="none"
          />
        </svg>
        Mai Sleep
      </div>
      <button
        className="mai-now"
        aria-pressed={mode === 'now'}
        onClick={() => {
          refresh(new Date())
          choose('now')
        }}
      >
        <svg
          width="17"
          height="17"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M14 2 3 14h8l-1 8 11-13h-8Z" />
        </svg>
        Sleep now
      </button>
      <div className="mai-modes">
        {(['wake', 'sleep'] as const).map((key) => (
          <button
            key={key}
            aria-pressed={mode === key}
            onClick={() => choose(key)}
          >
            {modes[key]}
            <span>{clock.format(localTime(times[key]))}</span>
          </button>
        ))}
      </div>
      {mode !== 'now' && (
        <TimeControl
          key={mode}
          label={modes[mode]}
          value={times[mode]}
          onChange={(time) => setTimes({ ...times, [mode]: time })}
        />
      )}
      <div role="status" aria-atomic="true">
        <div className="mai-caption">
          {mode === 'wake'
            ? 'Bedtimes for a ' + clock.format(start) + ' alarm'
            : 'Wake-up times if you sleep at ' + clock.format(start)}
        </div>
        <div
          className="mai-results"
          key={mode === 'now' ? now.getTime() : mode}
        >
          {options.map(({ time, count, quality }) => (
            <div
              key={count}
              className="mai-option"
              data-best={quality === 'Best'}
            >
              <span>{clock.format(time)}</span>
              {count} {count === 1 ? 'cycle' : 'cycles'}
              <span>{quality}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
