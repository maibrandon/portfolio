import { reflection, renderRoll } from './canopy'

export function animateUmbrella(
  canvas: HTMLCanvasElement,
  reduced: boolean,
  signal: AbortSignal,
) {
  const bg = canvas.getContext('2d')
  if (!bg) return
  const width = Math.min(2560, Math.ceil(canvas.clientWidth * devicePixelRatio))
  canvas.width = width
  canvas.height = Math.round((width * 9) / 16)
  bg.scale(width / 1600, canvas.height / 900)

  const image = new Image()
  const paint = () => {
    if (signal.aborted) return
    bg.fillStyle = '#1e1820'
    bg.fillRect(0, 0, 1600, 900)
    if (image.naturalWidth) {
      bg.globalAlpha = 0.63
      bg.drawImage(image, -4, -4, 1608, 536)
      bg.globalAlpha = 1
      reflection(bg, canvas, 532, 0.52)
    }
    const shade = bg.createLinearGradient(0, 520, 0, 900)
    shade.addColorStop(0, '#140e1600')
    shade.addColorStop(1, '#080609ce')
    bg.fillStyle = shade
    bg.fillRect(0, 520, 1600, 380)
  }

  image.onload = paint
  image.src = './pub-street.jpg'
  paint()
  const foreground = document.createElement('canvas')
  foreground.width = Math.round(width * 0.45)
  foreground.height = canvas.height
  foreground.className = 'canopy'
  canvas.after(foreground)
  const fallback = (target: HTMLCanvasElement) =>
    renderRoll(target, reduced, (cb) =>
      requestAnimationFrame((t) => {
        if (!signal.aborted) cb(t)
      }),
    )
  if (reduced || !window.Worker || !foreground.transferControlToOffscreen) {
    fallback(foreground)
    return
  }
  // WebGL initialization can block the UI thread for several frames.
  // An independent animation clock keeps the umbrella rolling through it.
  let worker: Worker | undefined
  const recover = () => {
    worker?.terminate()
    if (signal.aborted) return
    const replacement = foreground.cloneNode() as HTMLCanvasElement
    foreground.replaceWith(replacement)
    fallback(replacement)
  }
  try {
    worker = new Worker(new URL('./umbrella.worker.ts', import.meta.url), {
      type: 'module',
    })
    worker.onerror = recover
    const surface = foreground.transferControlToOffscreen()
    worker.postMessage(surface, [surface])
    signal.addEventListener('abort', () => worker?.terminate(), { once: true })
  } catch {
    recover()
  }
}
