import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './specter.css'

const code =
  'https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=VEH&sectionNum='

// Fictional intake. Replies are scripted and stay local.
const conversation = [
  {
    time: '6:29 PM',
    message:
      'Our client was rear-ended in Oakland. The drivers disagree about the light.',
    reply: 'What does each driver say happened just before impact?',
  },
  {
    time: '6:30 PM',
    message: 'She says she stopped for red. He says she braked on green.',
    reply: (
      <>
        Is there footage showing <strong>the signal and both cars</strong>? I’d
        want to see the gap between them before she braked.
      </>
    ),
  },
  {
    time: '6:31 PM',
    message:
      'A café camera caught it. Which statutes should I flag for our attorney?',
    reply: (
      <>
        I’d flag two sections of the California Vehicle Code.
        <a href={code + '21453.'} target="_blank" rel="noopener noreferrer">
          § 21453(a) · Red signals
        </a>
        Was the light already red when she reached the stop line?
        <a href={code + '21703.'} target="_blank" rel="noopener noreferrer">
          § 21703 · Following distance
        </a>
        Was he leaving enough room for the speed, traffic and road conditions?
      </>
    ),
  },
]

export function Specter() {
  const [visible, setVisible] = useState(2)
  const [panel, setPanel] = useState<'messages' | 'contact' | 'actions' | null>(
    null,
  )
  const [playing, setPlaying] = useState(false)
  const back = useRef<HTMLButtonElement>(null)
  const options = useRef<HTMLButtonElement>(null)
  const history = useRef<HTMLDivElement>(null)
  const typing = visible % 2 === 1
  const next = conversation[Math.floor(visible / 2)]
  const done = visible === conversation.length * 2

  useEffect(() => {
    if (!typing) return
    const isLastReply = visible === conversation.length * 2 - 1
    const timer = window.setTimeout(
      () => setVisible(visible + 1),
      isLastReply ? 2250 : 1950,
    )
    return () => window.clearTimeout(timer)
  }, [typing, visible])

  useEffect(() => {
    if (!playing || typing) return
    const timer = window.setTimeout(
      () => {
        if (done) setPlaying(false)
        else setVisible(visible + 1)
      },
      done ? 0 : 2200,
    )
    return () => window.clearTimeout(timer)
  }, [playing, typing, done, visible])

  function restart(autoplay = false) {
    options.current?.focus({ preventScroll: true })
    setVisible(2)
    setPlaying(autoplay)
    setPanel(null)
  }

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
    setPlaying(false)
    setPanel(null)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    setVisible(done ? 2 : visible + (reduced ? 2 : 1))
  }

  return (
    <div
      className="chat"
      role="group"
      aria-label="Specter conversation demo"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && panel) {
          e.stopPropagation()
          setPanel(null)
          if (panel === 'messages')
            requestAnimationFrame(() =>
              back.current?.focus({ preventScroll: true }),
            )
          if (panel === 'actions')
            options.current?.focus({ preventScroll: true })
        }
      }}
    >
      <div inert={panel === 'messages'}>
        <div className="chat-contact">
          <button
            className="chat-circle"
            ref={back}
            aria-label="Back to messages"
            onClick={() => {
              setPlaying(false)
              setPanel('messages')
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 4 7 12l8 8" />
            </svg>
          </button>
          <button
            className="chat-person"
            aria-expanded={panel === 'contact'}
            onClick={() => {
              setPlaying(false)
              setPanel(panel === 'contact' ? null : 'contact')
            }}
          >
            <span className="chat-avatar" aria-hidden="true">
              S
            </span>
            <span>
              Specter{' '}
              <svg width="9" height="12" viewBox="0 0 9 12" aria-hidden="true">
                <path d="m3 2 3 4-3 4" />
              </svg>
            </span>
          </button>
          <button
            className="chat-circle"
            aria-label={
              playing ? 'Pause demo' : 'Play conversation automatically'
            }
            title={playing ? 'Pause demo' : 'Play conversation automatically'}
            onClick={() => {
              setPanel(null)
              if (done) restart(true)
              else setPlaying(!playing)
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              {playing ? (
                <path d="M8 6v12m8-12v12" />
              ) : (
                <path d="M3 8q0-2 2-2h8q2 0 2 2v8q0 2-2 2H5q-2 0-2-2ZM15 11l6-4v10l-6-4" />
              )}
            </svg>
          </button>
        </div>
        {panel === 'contact' && (
          <div className="chat-details">
            Messaging agent for paralegals · Scripted demo
          </div>
        )}
        <div className="chat-body">
          <div
            className="chat-log"
            ref={history}
            role="log"
            aria-label="Messages"
            tabIndex={0}
          >
            <div className="chat-date">
              iMessage
              <br />
              Today {conversation[0].time}
            </div>
            {conversation.flatMap(({ time, message, reply }, i) =>
              [message, reply].map((text, side) => {
                const id = i * 2 + side
                if (id >= visible) return null
                return (
                  <div
                    key={id}
                    className={side ? 'bubble received' : 'bubble sent'}
                  >
                    <span className="sr-only">
                      {side ? 'Specter' : 'You'}:{' '}
                    </span>
                    {text}
                    <span className="sr-only">{time}</span>
                  </div>
                )
              }),
            )}
            {typing && <span className="delivered">Delivered</span>}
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
          {panel === 'actions' && (
            <div className="chat-actions">
              <button autoFocus onClick={() => restart()}>
                Restart conversation
              </button>
              <button onClick={() => restart(true)}>Play from the start</button>
            </div>
          )}
          <div className="chat-compose">
            <button
              className="chat-circle"
              ref={options}
              disabled={typing}
              aria-label="Conversation options"
              aria-expanded={panel === 'actions'}
              onClick={() => {
                setPlaying(false)
                setPanel(panel === 'actions' ? null : 'actions')
              }}
            >
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M4 12h16M12 4v16" />
              </svg>
            </button>
            <div className="chat-draft">
              {!done && <span>{typing ? 'iMessage' : next.message}</span>}
              <button
                className={done ? 'chat-replay' : 'chat-send'}
                onClick={send}
                aria-disabled={typing}
                tabIndex={typing ? -1 : 0}
                aria-label={
                  done
                    ? 'Replay conversation'
                    : typing
                      ? 'Waiting for Specter'
                      : 'Send: ' + next.message
                }
              >
                {done ? (
                  'Replay conversation'
                ) : (
                  <svg
                    width="38"
                    height="28"
                    viewBox="0 0 38 28"
                    aria-hidden="true"
                  >
                    {typing ? (
                      <path
                        stroke="#919196"
                        d="M10 13v2m4.5-6v10m4.5-13v16m4.5-13v10m4.5-6v2"
                      />
                    ) : (
                      <>
                        <rect
                          width="38"
                          height="28"
                          rx="14"
                          fill="#0091ff"
                          stroke="none"
                        />
                        <path
                          d="M19 20.5V7.5m-5.5 5.5L19 7.5l5.5 5.5"
                          strokeWidth="2.5"
                        />
                      </>
                    )}
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      {panel === 'messages' && (
        <div className="chat-inbox">
          <strong>Messages</strong>
          <button
            autoFocus
            onClick={() => {
              setPanel(null)
              requestAnimationFrame(() =>
                back.current?.focus({ preventScroll: true }),
              )
            }}
          >
            <span className="chat-avatar">S</span>
            <span>
              <strong>Specter</strong>
              {conversation[0].message}
            </span>
            <svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true">
              <path d="m3 3 6 6-6 6" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
