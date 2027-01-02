import { useBookInput } from './useBookInput'
import github from './assets/social/github.svg?inline'
import linkedin from './assets/social/linkedin.svg?inline'
import x from './assets/social/x.svg?inline'
import { ProjectDemo } from './ProjectDemo'
import { CopyEmail } from './CopyEmail'
import { SceneArrow } from './SceneArrow'
import {
  lazy,
  Component,
  Suspense,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import type { BookPage, Person } from './world'
import { finishTurn, requestTurn, resting } from './pageTurn'
import { experience, type Role } from './experience'
import { rolePages } from './rolePages'
import { projectPages } from './projectPages'
import { profiles, projects, type Story } from './stories'
import { LinkArrow } from './LinkArrow'
import './playbook.css'

export function StoryEntry({ story }: { story: Story }) {
  const destination = story.website
  return (
    <div className="story">
      {story.title && (
        <div className={story.logo ? 'role-heading story-heading' : undefined}>
          {story.logo && <img src={story.logo} alt="" width="44" height="44" />}
          <div>
            <h2
              className={
                story.emojiHeading
                  ? 'emoji-heading'
                  : story.repository
                    ? 'project-heading'
                    : undefined
              }
            >
              {destination ? (
                <a href={destination} target="_blank" rel="noopener noreferrer">
                  {story.title}
                  <LinkArrow />
                </a>
              ) : (
                story.title
              )}
              {story.repository && (
                <a
                  className="project-repo"
                  href={story.repository}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={story.title + ' on GitHub'}
                  title={story.title + ' on GitHub'}
                >
                  <img src={github} alt="" width="21" height="21" />
                </a>
              )}
            </h2>
            {story.subtitle && <p className="byline">{story.subtitle}</p>}
          </div>
        </div>
      )}
      {story.paragraphs.map((paragraph, i) => (
        <p key={i}>
          {story.stickers?.[i]?.map((sticker) => (
            <span
              key={sticker}
              aria-hidden="true"
              className={'sticker ' + sticker}
            />
          ))}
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
      {story.demo && <ProjectDemo demo={story.demo} />}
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

export function SocialLinks({
  className = 'social-links',
}: {
  className?: string
}) {
  const links = [
    [github, 'GitHub', profiles.github],
    [linkedin, 'LinkedIn', profiles.linkedin],
    [x, 'X', profiles.x],
  ]
  return (
    <div className={className}>
      {links.map(([icon, label, url]) => (
        <a
          key={label}
          href={url}
          aria-label={label}
          title={label}
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={icon} width="19" height="19" alt="" />
        </a>
      ))}
      <CopyEmail />
    </div>
  )
}

type RoleProps = { role: Role; formatPoint?: (text: string) => React.ReactNode }
export function ExperienceEntry({ role, formatPoint }: RoleProps) {
  return (
    <div className="role">
      <div className="role-heading">
        <img
          src={`/experience/${role.logo}.png`}
          onError={(event) => { event.currentTarget.hidden = true }}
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
          <li key={point}>{formatPoint ? formatPoint(point) : point}</li>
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
                onError={(event) => {
                  event.currentTarget.hidden = true
                }}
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

type Book = Person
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
export function Umbrella() {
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
      </div>
      <footer>
        {entries && <SocialLinks />}
        <div className="folio" aria-hidden="true">
          {entries || page === 0 ? page + 1 : '✦'}
        </div>
      </footer>
    </section>
  )
}

function useBookPages(
  book: React.RefObject<HTMLElement | null>,
  source: readonly BookPage[],
  portrait: boolean,
) {
  const enabled = !portrait && (source === experience || source === projects)
  const [pages, setPages] = useState(source)
  useLayoutEffect(() => {
    const article = book.current
    if (!enabled || !article) return
    const isProject = source === projects
    const blocks = Array.from(
      article.querySelectorAll<HTMLElement>(isProject ? '.story' : '.role'),
    )
    const paper = blocks[0].parentElement!
    // Measure natural block heights, independent of how they are grouped.
    const measure = () => {
      const css = getComputedStyle(paper)
      const available =
        paper.clientHeight -
        parseFloat(css.paddingTop) -
        parseFloat(css.paddingBottom)
      const heights = blocks.map((block) => block.offsetHeight)
      const gap = parseFloat(css.rowGap)
      const next = isProject
        ? projectPages(projects.flat(), heights, available - 2, gap)
        : rolePages(experience.flat(), heights, available - 2, gap)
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
  }, [book, enabled, pages, source])
  return enabled ? pages : source
}

export function Playbook({
  item,
  back,
  backLabel,
  paused,
}: {
  paused: boolean
  item: Book
  backLabel: string
  back: () => void
}) {
  const showViewer = useSyncExternalStore(
    watchLayout,
    () => viewerLayout.matches,
  )
  const portrait = useSyncExternalStore(subscribe, () => single.matches)
  const step = portrait ? 1 : 2
  const book = useBookInput()
  const pages = useBookPages(book, item.pages, portrait)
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
    if (paused || turn.hinge !== null) return
    const article = book.current
    if (!article) return
    // A menu opened during a page turn keeps its own focus.
    const current = document.activeElement
    if (
      opened.current &&
      !current?.matches('.mode-switch') &&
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
  }, [first, step, turn.hinge, paused])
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
      <button className="scene-link" onClick={back}>
        <SceneArrow /> {backLabel}
      </button>
      {showViewer &&
        'name' in item &&
        (paused ? <div className="guest-viewer" /> : <Portrait p={item} />)}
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
              <span className="corner-arrow" aria-hidden="true">←</span>
            </button>
          )}
          {first + step < total && (
            <button
              className="next corner"
              aria-label="Next page"
              onClick={() => flip(1)}
            >
              <span className="corner-arrow" aria-hidden="true">→</span>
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
