import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './specter.css'

const code =
  'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=VEH&sectionNum='

// Adapted from a recorded demo. Replies are scripted and stay local.
const conversation = [
  {
    time: '6:29 PM',
    message: 'can you help me out with my case',
    reply:
      "Yeah. Hit me with the facts — jurisdiction, what happened, injuries, coverage if you've got it.",
  },
  {
    time: '6:37 PM',
    message: 'I ran a red light and rear ended a car in california',
    reply: (
      <>
        Quick reality check before I dig in:
        <br />
        <strong>Anyone hurt?</strong> (theirs or yours)
        <br />
        <strong>Were you ticketed?</strong> And has anyone filed a claim yet?
      </>
    ),
  },
  {
    time: '6:38 PM',
    message:
      'Yes hurt someone - what is the relevant statute for the liability',
    reply: (
      <>
        I’d start with two sections of the California Vehicle Code.
        <a href={code + '21453.'} target="_blank" rel="noopener noreferrer">
          § 21453(a) · Red signals
        </a>
        Stopping at a steady circular red light.
        <a href={code + '21703.'} target="_blank" rel="noopener noreferrer">
          § 21703 · Following distance
        </a>
        Whether the gap was reasonable given speed, traffic and road conditions.
      </>
    ),
  },
]

export function Specter() {
  const [visible, setVisible] = useState(2)
  const history = useRef<HTMLDivElement>(null)
  const typing = visible % 2 === 1
  const next = conversation[Math.floor(visible / 2)]
  const done = visible === conversation.length * 2

  useEffect(() => {
    if (!typing) return
    const timer = window.setTimeout(() => setVisible(visible + 1), 1350)
    return () => window.clearTimeout(timer)
  }, [typing, visible])

  useLayoutEffect(() => {
    const log = history.current
    if (!log) return
    // Keep the start of a long reply visible without scrolling the book.
    const last = log.lastElementChild
    const space = Math.max(log.clientHeight, (last?.clientHeight ?? 0) + 24)
    log.scrollTop = visible <= 2 ? 0 : log.scrollHeight - space
  }, [visible])

  function send() {
    if (typing) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    setVisible(done ? 2 : visible + (reduced ? 2 : 1))
  }

  return (
    <div className="chat" role="group" aria-label="Specter conversation demo">
      <div className="chat-contact">
        <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
          <circle cx="18" cy="18" r="18" fill="#38404e" />
          <path fill="#eff2ff" d="M8 27V16a10 10 0 0 1 20 0v11l-5-3-5 3-5-3Z" />
          <path
            stroke="#293041"
            strokeWidth="3"
            strokeLinecap="round"
            d="M15 15v2m7-2v2"
          />
        </svg>
        <div>
          <strong>Specter</strong>
          <div>{typing ? 'typing…' : 'online'}</div>
        </div>
        <button
          aria-label="Restart conversation"
          title="Restart conversation"
          onClick={() => setVisible(2)}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 4v6h6M3 10a9 9 0 1 1 1 7" />
          </svg>
        </button>
      </div>
      <div
        className="chat-log"
        ref={history}
        role="log"
        aria-label="Messages"
        tabIndex={0}
      >
        <div className="chat-date">Today</div>
        {conversation.flatMap(({ time, message, reply }, i) =>
          [message, reply].map((text, side) => {
            const id = i * 2 + side
            if (id >= visible) return null
            return (
              <div
                key={id}
                className={side ? 'bubble received' : 'bubble sent'}
              >
                <span className="sr-only">{side ? 'Specter' : 'You'}: </span>
                {text}
                <span className="chat-time">
                  {time}
                  {!side && (
                    <svg
                      viewBox="0 0 20 12"
                      width="18"
                      height="12"
                      fill="none"
                      stroke={
                        typing && id === visible - 1
                          ? 'currentColor'
                          : '#60d2ff'
                      }
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="m1 6 4 4 8-9M8 8l2 2 8-9" />
                    </svg>
                  )}
                </span>
              </div>
            )
          }),
        )}
        {typing && (
          <div
            className="bubble received typing"
            aria-label="Specter is typing"
          >
            <i />
            <i />
            <i />
          </div>
        )}
      </div>
      <button
        className="chat-send"
        onClick={send}
        aria-disabled={typing}
        aria-label={
          done
            ? 'Replay conversation'
            : typing
              ? 'Waiting for Specter'
              : 'Send: ' + next.message
        }
      >
        <span className="chat-sizer" aria-hidden="true">
          {conversation[2].message}
        </span>
        {done ? (
          <span className="chat-replay">Replay conversation</span>
        ) : (
          <>
            <span>{typing ? 'Message' : next.message}</span>
            <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="20" fill="#29d474" />
              <path fill="#071f16" d="m11 10 21 10-21 10 2-9 11-1-11-1Z" />
            </svg>
          </>
        )}
      </button>
    </div>
  )
}
