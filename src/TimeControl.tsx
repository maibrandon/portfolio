import { useState } from 'react'

const digits = (value: number) => String(value).padStart(2, '0')

function TimePart({
  hour,
  value,
  change,
  advance,
}: {
  hour: boolean
  value: number
  advance: (n: number) => void
  change: (n: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const label = hour ? 'Hour' : 'Minute'
  const min = hour ? 1 : 0
  const max = hour ? 12 : 59

  function step(amount: number) {
    setDraft(null)
    advance(amount)
  }

  function arrow(up: boolean) {
    return (
      <button
        type="button"
        aria-label={`${up ? 'Increase' : 'Decrease'} ${label.toLowerCase()}`}
        onClick={() => step(up ? 1 : -1)}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d={up ? 'M4 11l5-5 5 5' : 'M4 7l5 5 5-5'}
            stroke="currentColor"
            fill="none"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    )
  }

  return (
    <div className="time-part">
      {arrow(true)}
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        role="spinbutton"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        value={draft ?? digits(value)}
        onFocus={(e) => e.currentTarget.select()}
        onClick={(e) => e.currentTarget.select()}
        onBlur={() => setDraft(null)}
        onChange={(e) => {
          const raw = e.target.value
          if (!/^\d{0,2}$/.test(raw) || Number(raw) > max) return
          setDraft(raw)
          if (raw && Number(raw) >= min) change(Number(raw))
          if (raw.length === 2) e.target.select()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault()
            setDraft(null)
            change(e.key === 'Home' ? min : max)
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            step(e.key === 'ArrowUp' ? 1 : -1)
          }
        }}
      />
      {arrow(false)}
    </div>
  )
}

export function TimeControl({
  value,
  onChange,
  label,
}: {
  value: string
  onChange: (value: string) => void
  label: string
}) {
  const [hours, minutes] = value.split(':').map(Number)
  const pm = hours >= 12
  function set(h: number, m: number) {
    const total = (h * 60 + m + 1440) % 1440
    onChange(digits(Math.floor(total / 60)) + ':' + digits(total % 60))
  }
  return (
    <div className="time-control" role="group" aria-label={label}>
      <TimePart
        hour
        advance={(n) => set(hours + n, minutes)}
        value={hours % 12 || 12}
        change={(n) => set((pm ? 12 : 0) + (n % 12), minutes)}
      />
      <span aria-hidden="true">:</span>
      <TimePart
        hour={false}
        advance={(n) => set(hours, minutes + n)}
        value={minutes}
        change={(n) => set(hours, n)}
      />
      <button
        type="button"
        className="time-period"
        aria-label={pm ? 'PM, switch to AM' : 'AM, switch to PM'}
        onClick={() => set(hours + 12, minutes)}
      >
        {pm ? 'PM' : 'AM'}
      </button>
    </div>
  )
}
