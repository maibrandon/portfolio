import { useEffect, useRef } from 'react'
import title from './assets/intro-title.svg?inline'

const clip = new URL('./assets/umbrella.mp4', import.meta.url).href
const poster = new URL('./assets/umbrella.jpg', import.meta.url).href

export function PubIntro() {
  const video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const player = video.current!
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) player.pause()
    })
    observer.observe(player)
    const pause = () => player.pause()
    const leaf = player.closest('.leaf')
    const changes = new MutationObserver(() => {
      if (leaf?.hasAttribute('inert')) pause()
    })
    if (leaf) changes.observe(leaf, { attributeFilter: ['inert'] })
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    motion.addEventListener('change', pause)
    document.addEventListener('visibilitychange', pause)
    return () => {
      changes.disconnect()
      observer.disconnect()
      motion.removeEventListener('change', pause)
      document.removeEventListener('visibilitychange', pause)
      pause()
    }
  }, [])

  function play() {
    // Leave the poster in place if the browser blocks playback.
    void video.current!.play().catch(() => {})
  }

  return (
    <button
      className="pub-intro"
      type="button"
      aria-label="Play or pause the Brandon’s Pub intro"
      onPointerEnter={event => {
        if (event.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          play()
      }}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse') video.current?.pause()
      }}
      onBlur={() => video.current?.pause()}
      onClick={() => video.current!.paused ? play() : video.current!.pause()}
    >
      <video ref={video} src={clip} poster={poster} muted playsInline preload="none" aria-hidden="true" />
      <img src={title} alt="" draggable={false} />
    </button>
  )
}
