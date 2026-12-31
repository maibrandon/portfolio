import { useState } from 'react'
import { compareGyms, gymHours, quietTimes } from './gymHours'
import './gymComparison.css'

function Gym({ name, value }: { name: 'MAC' | 'RAC'; value: number }) {
  return (
    <div className="gym">
      <svg
        aria-hidden="true"
        viewBox="0 0 110 44"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d="M2 42h106M8 39h5m84 0h5" />
        {name === 'MAC' ? (
          <>
            <path d="M15 42V18Q55-10 95 18V42M15 20h80M20 17Q55-5 90 17M36 42V16h38v26M33 16h44v-4H33zM40 42V31h30v11M50 31v11m10 0V31" />
            <path
              strokeWidth="3"
              strokeDasharray="2 3"
              d="M41 24h29M20 27h13m45 0h13M20 34h13m45 0h13"
            />
          </>
        ) : (
          <>
            <path d="M14 42V23h23V12l55-8v38M32 13l65-10M14 26h23m0-10 55-8M37 42V15m7 0v15h41V10M45 42v-8h22v8M56 34v8M72 42v-8h13v8M44 22l41-3M54 14v16m10-18v18m10-19v19" />
            <path
              strokeWidth="3"
              strokeDasharray="2 3"
              d="M19 32h15m-15 5h15"
            />
          </>
        )}
      </svg>
      <div className="gym-reading">
        <strong>{name} gym</strong>
        <span>{value}%</span>
      </div>
      <div className="gym-meter" aria-hidden="true">
        <div style={{ width: value + '%' }} />
      </div>
    </div>
  )
}

export function GymComparison() {
  const [index, select] = useState(1)
  const entry = gymHours[index]
  const { hours, soon, today } = quietTimes(index)
  return (
    <div className="gym-demo" role="group" aria-label="Gym occupancy demo">
      <div aria-live="polite" aria-atomic="true">
        <div className="gym-pick">
          {compareGyms(entry)} at {entry.time}
        </div>
        <div className="gym-pair">
          <Gym name="MAC" value={entry.mac} />
          <Gym name="RAC" value={entry.rac} />
        </div>
        <dl className="gym-forecast">
          <div>
            <dt>
              Quietest{' '}
              {hours === 1
                ? 'in the next hour'
                : 'in the next ' + hours + ' hours'}
            </dt>
            <dd>
              <span>{soon.gym}</span> <strong>{soon.time}</strong> ·{' '}
              {soon.occupancy}%
            </dd>
          </div>
          <div>
            <dt>Quietest remaining today</dt>
            <dd>
              <span>{today.gym}</span> <strong>{today.time}</strong> ·{' '}
              {today.occupancy}%
            </dd>
          </div>
        </dl>
      </div>
      <input
        type="range"
        aria-label="Compare gym occupancy by time"
        aria-valuetext={entry.time}
        min={0}
        max={gymHours.length - 1}
        value={index}
        onChange={(event) => select(event.currentTarget.valueAsNumber)}
        onKeyDown={(event) => {
          if (event.key.startsWith('Arrow')) event.stopPropagation()
        }}
        onTouchStart={(event) => event.stopPropagation()}
      />
      <div className="gym-ticks" aria-hidden="true">
        {gymHours.map(({ time }, i) => (
          <span key={time} className={i === index ? 'selected' : ''}>
            {time.split(' ')[0]}
            <span>PM</span>
          </span>
        ))}
      </div>
    </div>
  )
}
