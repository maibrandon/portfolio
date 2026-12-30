import {
  lazy,
  Component,
  Suspense,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { Person, contact } from './world'
import { finishTurn, requestTurn, resting } from './pageTurn'
import { experience, type Role } from './experience'
import { rolePages } from './rolePages'
import { profiles, type Story } from './stories'
import { LinkArrow } from './LinkArrow'
import './playbook.css'

function StoryEntry({ story }: { story: Story }) {
  const destination = story.website ?? story.repository
  return (
    <div className="story">
      <div className={story.logo ? 'role-heading story-heading' : undefined}>
        {story.logo && <img src={story.logo} alt="" width="44" height="44" />}
        <div>
          <h2>
            {destination ? (
              <a href={destination} target="_blank" rel="noopener noreferrer">
                {story.title}
                <LinkArrow />
              </a>
            ) : (
              story.title
            )}
          </h2>
          {story.subtitle && <p className="byline">{story.subtitle}</p>}
        </div>
      </div>
      {story.paragraphs.map((paragraph, i) => (
        <p key={i}>
          {typeof paragraph === 'string'
            ? paragraph
            : paragraph.map((part) =>
                typeof part === 'string' ? (
                  part
                ) : (
                  <a
                    key={part.href}
                    href={part.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {part.text}
                  </a>
                ),
              )}
        </p>
      ))}
      {story.bullets && (
        <ul>
          {story.bullets.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
      )}
      {story.interview && (
        <a
          className="interview"
          href={story.interview}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src="/tmu-interview.jpg" width="818" height="613" alt="" />
          <span>
            <small>TMU interview</small>
            <strong>
              Balancing badminton, classes and my{' '}
              <span className="whitespace-nowrap">
                internship
                <LinkArrow />
              </span>
            </strong>
          </span>
        </a>
      )}
    </div>
  )
}

function SocialLinks({ project }: { project?: Story }) {
  const links = [
    [
      'github',
      project?.repository ? project.title + ' on GitHub' : 'GitHub',
      project?.repository ?? profiles.github,
    ],
    ['linkedin', 'LinkedIn', profiles.linkedin],
    ['x', 'X', profiles.x],
  ]
  return (
    <div className="social-links">
      {links.map(([icon, label, url]) => (
        <a
          key={icon}
          href={url}
          aria-label={label}
          title={label}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={'/social/' + icon + '.svg'} width="19" height="19" alt="" />
        </a>
      ))}
    </div>
  )
}

function ExperienceEntry({ role }: { role: Role }) {
  return (
    <div className="role">
      <div className="role-heading">
        <img
          src={`/experience/${role.logo}.png`}
          alt=""
          width="44"
          height="44"
        />
        <div>
          <h2>{role.company}</h2>
          <div>{role.title}</div>
        </div>
        <span>{role.dates}</span>
      </div>
      <p>{role.body}</p>
      <ul>
        {role.bullets.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      {role.editions && (
        <div className="editions">
          {role.editions.map(({ season, feature, url }) => (
            <a
              key={season}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={`/experience/${season}.jpg`}
                alt={`Shopify Editions ${season} 2026`}
                width="400"
                height="210"
              />
              {feature}
              <LinkArrow />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

type Book = Person | typeof contact
const Viewer = lazy(() => import('./GuestViewer'))
// Keep the book usable if a second WebGL context is unavailable.
class Portrait extends Component<{ p: Person }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (this.state.failed) return null
    return (
      <Suspense fallback={<div className="guest-viewer" />}>
        <Viewer p={this.props.p} />
      </Suspense>
    )
  }
}
const viewerLayout = matchMedia(
  '(orientation: landscape) and (min-width: 640px) and (min-height: 611px)',
)
function watchLayout(update: () => void) {
  viewerLayout.addEventListener('change', update)
  return () => viewerLayout.removeEventListener('change', update)
}
const single = matchMedia('(orientation:portrait), (max-width: 639px)')
function subscribe(update: () => void) {
  single.addEventListener('change', update)
  return () => single.removeEventListener('change', update)
}

// A small printer's ornament inspired by the umbrella at the pub door.
function Umbrella() {
  return (
    <svg
      className="umbrella"
      viewBox="0 0 160 102"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(18 80 50)">
        <path d="M80 9V81a8 8 0 1 1-16 0" strokeWidth="3" />
        <path
          fill="#d99b21"
          d="M31 53Q39 16 80 14Q121 16 129 53Q117 43 105 53Q92 43 80 53Q68 43 55 53Q43 43 31 53Z"
        />
        <path
          fill="#ffdc61"
          d="M55 53Q57 25 80 14Q103 25 105 53Q92 43 80 53Q68 43 55 53Z"
        />
        <path
          d="M80 14V53M38 42Q52 20 76 17M84 17Q100 23 102 47"
          strokeWidth="1"
        />
      </g>
      <path d="M18 62h26m-15 5h10m76 1h30m-24 5h12M38 28v10m-5-5h10m86-17v10m-5-5h10" />
    </svg>
  )
}
function Leaf({
  item,
  page,
  active,
}: {
  item: Book
  page: number
  active: boolean
}) {
  const entries = item.pages[page - 1]
  const paper = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const node = paper.current
    if (!active || !node) return
    function update() {
      if (!node) return
      const remaining = node.scrollHeight - node.clientHeight - node.scrollTop
      node.toggleAttribute('data-more', remaining > 1)
    }
    const observer = new ResizeObserver(update)
    observer.observe(node)
    // Text wrapping, fonts and images can change without resizing the leaf.
    for (const child of node.children) observer.observe(child)
    node.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      observer.disconnect()
      node.removeEventListener('scroll', update)
    }
  }, [active, entries])
  return (
    <section
      inert={!active}
      aria-hidden={!active}
      className="leaf"
      aria-label={'Page ' + (page + 1)}
    >
      <div className="running-title">{entries && <Umbrella />}</div>
      <div ref={paper} className="paper-text" tabIndex={0}>
        {page === 0 && (
          <div className="title-page">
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
              <h1>{item.section}</h1>
            </div>
            <Umbrella />
          </div>
        )}
        {entries?.map((entry) =>
          'company' in entry ? (
            <ExperienceEntry role={entry} key={entry.title} />
          ) : (
            <StoryEntry story={entry} key={entry.title} />
          ),
        )}
        {item.pages.length > 1 && page === item.pages.length && (
          <div className="book-ending" aria-hidden="true">
            <Umbrella />
          </div>
        )}
      </div>
      <footer>
        {entries && item.section === 'About' && (
          <h3 className="text-center font-bold">Let’s connect!</h3>
        )}
        {entries && (
          <SocialLinks
            project={entries.find(
              (entry): entry is Story => 'repository' in entry,
            )}
          />
        )}
        <div className="folio" aria-hidden="true">
          {entries || page === 0 ? page + 1 : '✦'}
        </div>
      </footer>
    </section>
  )
}

function useRolePages(
  book: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  const [pages, setPages] = useState(experience)
  useLayoutEffect(() => {
    const article = book.current
    if (!enabled || !article) return
    const roles = experience.flat()
    const blocks = Array.from(article.querySelectorAll<HTMLElement>('.role'))
    const paper = blocks[0].parentElement!
    // Measure natural block heights, independent of how they are grouped.
    const measure = () => {
      const css = getComputedStyle(paper)
      const available =
        paper.clientHeight -
        parseFloat(css.paddingTop) -
        parseFloat(css.paddingBottom)
      const next = rolePages(
        roles,
        blocks.map((block) => block.offsetHeight),
        available - 2,
        parseFloat(css.rowGap),
      )
      setPages((previous) =>
        previous.length === next.length &&
        previous.every((page, i) => page.length === next[i].length)
          ? previous
          : next,
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(paper)
    blocks.forEach((block) => observer.observe(block))
    measure()
    return () => observer.disconnect()
  }, [book, enabled, pages])
  return enabled ? pages : experience
}

export function Playbook({ item, back }: { item: Book; back: () => void }) {
  const showViewer = useSyncExternalStore(
    watchLayout,
    () => viewerLayout.matches,
  )
  const portrait = useSyncExternalStore(subscribe, () => single.matches)
  const step = portrait ? 1 : 2
  const book = useRef<HTMLElement>(null)
  const grouped = useRolePages(book, item.pages === experience && !portrait)
  const pages = item.pages === experience ? grouped : item.pages
  const layout = useRef({ pages, step })
  const bookmark = useRef<(typeof pages)[number][number] | undefined>(undefined)
  const [turn, setTurn] = useState(() => resting(0))
  const first = turn.page - (turn.page % step)
  const total = pages.length + 1
  const outside = useRef(false)
  const opened = useRef(false)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  function flip(direction: number) {
    const instant = matchMedia('(prefers-reduced-motion: reduce)').matches
    setTurn((state) => requestTurn(state, direction, step, total, instant))
    book.current?.focus({ preventScroll: true })
  }
  useLayoutEffect(() => {
    // Track the entry, not its page number, when a resize changes the spread.
    if (layout.current.pages !== pages || layout.current.step !== step) {
      layout.current = { pages, step }
      const saved = bookmark.current
      const page = saved
        ? pages.findIndex((entries) => entries.includes(saved)) + 1
        : 0
      setTurn(resting(page - (page % step)))
    } else if (turn.hinge === null) {
      const saved = bookmark.current
      if (
        !saved ||
        !pages
          .slice(Math.max(0, first - 1), first + step - 1)
          .some((entries) => entries.includes(saved))
      ) {
        bookmark.current = pages[first - 1]?.[0]
      }
    }
  }, [pages, step, first, turn.hinge])
  useLayoutEffect(() => {
    if (turn.hinge !== null) return
    const article = book.current
    if (!article) return
    // A menu opened during a page turn keeps its own focus.
    const current = document.activeElement
    if (
      opened.current &&
      current !== document.body &&
      !article.contains(current)
    )
      return
    opened.current = true
    const pages = article.querySelectorAll<HTMLElement>(
      '.leaf:not([inert]) .paper-text',
    )
    // On the opening spread, keyboard scrolling should reach the first entry.
    const target = first === 0 && step === 2 ? pages[1] : pages[0]
    target?.focus({ preventScroll: true })
  }, [first, step, turn.hinge])
  useLayoutEffect(() => {
    if (turn.hinge === null) return
    const sheet = book.current?.querySelector('.turning')
    // Also settles when reduced motion disables transitions, or a reversal
    // lands before the browser has painted the first frame.
    const motion = sheet
      ?.getAnimations()
      .find(
        (a) =>
          a instanceof CSSTransition && a.transitionProperty === 'transform',
      )
    let current = true
    const finish = () => {
      if (current) setTurn((state) => finishTurn(state, step))
    }
    if (motion) motion.finished.then(finish, finish)
    else finish()
    return () => {
      current = false
    }
  }, [step, turn.hinge, turn.page])
  function leaf(page: number) {
    return (
      <Leaf
        item={{ ...item, pages }}
        page={page}
        active={page >= first && page < first + step && page < total}
      />
    )
  }
  return (
    <div
      className="reading"
      onPointerDownCapture={(e) => {
        outside.current = e.isPrimary && e.target === e.currentTarget
      }}
      onPointerCancel={() => {
        outside.current = false
      }}
      onClick={(e) => {
        // A drag or selection that started on the paper must never dismiss it.
        if (outside.current && e.target === e.currentTarget) back()
        outside.current = false
      }}
    >
      <button className="return" onClick={back}>
        ← Back to booth
      </button>
      {showViewer && 'name' in item && <Portrait p={item} />}
      <article
        className="playbook"
        ref={book}
        tabIndex={-1}
        aria-label={item.section}
        onKeyDown={(e) => {
          if (e.altKey || e.metaKey || e.ctrlKey) return
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            if (e.repeat && turn.hinge !== null) return
            e.preventDefault()
            flip(e.key === 'ArrowRight' ? 1 : -1)
          }
        }}
        onTouchStart={(e) => {
          const t = e.touches[0]
          swipe.current =
            e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null
        }}
        onTouchCancel={() => (swipe.current = null)}
        onTouchEnd={(e) => {
          const start = swipe.current
          swipe.current = null
          if (!start) return
          const dx = e.changedTouches[0].clientX - start.x,
            dy = e.changedTouches[0].clientY - start.y
          if (
            Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6) &&
            !window.getSelection()?.toString()
          )
            flip(dx < 0 ? 1 : -1)
        }}
      >
        <div className={'spread' + (portrait ? ' single' : '')}>
          {!portrait && leaf(0)}
          {Array.from({ length: Math.ceil(total / step) }, (_, i) => {
            const hinge = i * step
            const turned = hinge < first
            const moving = turn.hinge === hinge
            return (
              <div
                key={hinge}
                className={
                  'sheet' +
                  (turned ? ' turned' : '') +
                  (moving ? ' turning' : '')
                }
                style={{
                  zIndex: moving ? total + 1 : turned ? i + 1 : total - i,
                }}
              >
                {leaf(hinge + step - 1)}
                {!portrait && hinge + step < total && leaf(hinge + step)}
              </div>
            )
          })}
          {first > 0 && (
            <button
              className="prev corner"
              aria-label="Previous page"
              onClick={() => flip(-1)}
            >
              ←
            </button>
          )}
          {first + step < total && (
            <button
              className="next corner"
              aria-label="Next page"
              onClick={() => flip(1)}
            >
              {portrait && first === 0 && <span>Read </span>}→
            </button>
          )}
        </div>
        <span className="sr-only" role="status">
          Page {first + 1}
          {step === 2 && first + 1 < total ? ' and ' + (first + 2) : ''} of{' '}
          {total}
        </span>
      </article>
    </div>
  )
}
