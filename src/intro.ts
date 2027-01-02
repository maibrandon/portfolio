// Native links work even before React attaches, or when autoplay fails.
export function startIntro() {
  const intro = document.querySelector<HTMLElement>('#intro')!
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const video = intro.querySelector('video')!
  const events = new AbortController()
  const options = { signal: events.signal }
  function poster() {
    video.classList.remove('playing')
  }
  function play() {
    if (motion.matches) {
      video.pause()
      poster()
    } else {
      video.muted = true
      void video.play().catch(poster)
    }
  }
  video.addEventListener('playing', () => {
    if (!motion.matches) video.classList.add('playing')
  }, options)
  video.addEventListener('error', poster, options)
  motion.addEventListener('change', play, options)
  // A late module can take over after the static recovery screen.
  document.getElementById('startup-help')?.remove()
  function dismiss() {
    if (events.signal.aborted) return
    events.abort()
    video.pause()
    intro.inert = true
    intro.style.opacity = '0'
    document.getElementById('root')!.inert = false
    setTimeout(() => intro.remove(), motion.matches ? 0 : 360)
  }
  if (intro.hidden) dismiss()
  else play()
  return {
    dismiss,
    // Park the scene after its first frame, even if the visitor waits.
    ready(hold: (value: boolean) => void) {
      if (events.signal.aborted) return
      hold(true)
      events.signal.addEventListener('abort', () => hold(false), { once: true })
    },
  }
}
