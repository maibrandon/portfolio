import { introTiming } from './introTiming'

export function startIntro() {
  const intro = document.querySelector<HTMLElement>('#intro')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const start = performance.now()
  const events = new AbortController()
  // Keep the poster for reduced motion or blocked autoplay. The scene
  // handoff never depends on network or decoder events from the video.
  const video = intro.querySelector('video')!
  if (!reduced) {
    video.muted = true
    video.addEventListener('playing', () => video.classList.add('playing'))
    video.addEventListener('error', () => video.classList.remove('playing'))
    void video.play().catch(() => {})
  }
  const options = { signal: events.signal }
  let ready = false
  function dismiss() {
    if (events.signal.aborted) return
    events.abort()
    clearTimeout(timeout)
    const transferFocus = intro.contains(document.activeElement)
    intro.style.opacity = '0'
    intro.style.pointerEvents = 'none'
    document.getElementById('root')!.inert = false
    intro.inert = true
    if (transferFocus)
      (
        document.querySelector<HTMLElement>('.quick') ??
        document.querySelector<HTMLButtonElement>('main .mode-switch')
      )?.focus({ preventScroll: true })
    setTimeout(() => intro.remove(), reduced ? 0 : 360)
  }
  // Keep navigation accessible even on a stalled renderer download.
  let timeout = window.setTimeout(dismiss, 6000)
  const help = document.getElementById('startup-help')
  // A late module can take over without replaying the intro.
  help?.remove()
  if (intro.hidden) dismiss()
  intro.addEventListener('click', dismiss, options)
  window.addEventListener(
    'keydown',
    (e) => {
      // Give Tab a real stop on the link. Enter must reach its click handler.
      if (e.key === 'Tab' && !intro.contains(document.activeElement)) {
        e.preventDefault()
        document.getElementById('intro-quick')?.focus()
        return
      }
      if (e.key === 'Enter' && intro.contains(document.activeElement)) return
      if (['Escape', 'Tab', 'Enter', ' '].includes(e.key)) {
        e.preventDefault()
        dismiss()
      }
    },
    options,
  )
  return (hold?: (value: boolean) => void) => {
    if (ready || events.signal.aborted) return
    ready = true
    clearTimeout(timeout)
    const { delay, holdFor } = introTiming(performance.now() - start, reduced)
    // FirstFrame has already rendered the scene. Give it a running start
    // before the dissolve, and avoid pausing at all on a slow startup.
    if (hold && holdFor) {
      hold(true)
      const resume = () => {
        events.signal.removeEventListener('abort', resume)
        window.clearTimeout(resumeTimer)
        hold(false)
      }
      const resumeTimer = window.setTimeout(resume, holdFor)
      events.signal.addEventListener('abort', resume, { once: true })
    }
    timeout = window.setTimeout(dismiss, delay)
  }
}
