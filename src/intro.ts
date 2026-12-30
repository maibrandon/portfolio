import { introDuration } from './introTiming'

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
    intro.style.opacity = '0'
    intro.style.pointerEvents = 'none'
    document.getElementById('root')!.inert = false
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
      if (['Escape', 'Tab', 'Enter', ' '].includes(e.key)) dismiss()
    },
    options,
  )
  return () => {
    if (ready || events.signal.aborted) return
    ready = true
    clearTimeout(timeout)
    timeout = window.setTimeout(
      dismiss,
      reduced ? 0 : Math.max(0, introDuration - (performance.now() - start)),
    )
  }
}
