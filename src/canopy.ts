import { introDuration } from './introTiming'
// Orthographic projection in a 1600 × 900 frame. Keep the intro independent
// of the lazy WebGL bundle so the same shot works without a GPU.
type Point = [number, number]
type Brush = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D

function drawCanopy(ctx: Brush, t: number) {
  // One gust, then ease to rest. Stay on the same face throughout.
  const travel = 1 - (1 - t) ** 2
  const turn = 0.31 - 0.85 * travel
  const tilt = -0.46 - 0.34 * Math.sin(Math.PI * t) ** 2
  const radius = 240 - 19 * travel
  const x = 672 + 164 * travel
  const project = (u: number, v: number, z: number): Point => {
    const across = u * Math.cos(tilt) + z * Math.sin(tilt)
    return [
      x - radius * (across * 0.69 - v * 0.724),
      radius * (across * 0.724 + v * 0.69),
    ]
  }
  const panel = (i: number, r: number) =>
    project(
      r * Math.cos(turn + (i * Math.PI) / 4),
      r * Math.sin(turn + (i * Math.PI) / 4),
      0.43 * (1 - r * r),
    )
  const rim = Array.from({ length: 8 }, (_, i) => panel(i, 1))
  const peak = project(0, 0, 0.43)
  // Blend contact between adjacent ribs instead of snapping at each corner.
  const bottom = Math.max(...rim.map((p) => p[1]))
  const base =
    655 -
    bottom -
    5 * Math.log(rim.reduce((sum, p) => sum + Math.exp((p[1] - bottom) / 5), 0))
  ctx.save()
  ctx.translate(0, base)
  function line(points: Point[], width: number, color: string) {
    ctx.beginPath()
    for (const [px, py] of points) ctx.lineTo(px, py)
    ctx.lineWidth = width
    ctx.strokeStyle = color
    ctx.stroke()
  }
  ctx.lineCap = 'round'
  const handle = () =>
    line(
      [
        peak,
        project(0, 0, -0.87),
        ...Array.from({ length: 17 }, (_, i) =>
          project(
            0,
            0.114 * (Math.cos((i * Math.PI) / 16) - 1),
            -0.87 - 0.114 * Math.sin((i * Math.PI) / 16),
          ),
        ),
      ],
      radius * 0.028,
      '#382316',
    )
  handle()
  // The parabolic ribs project to quadratic curves. Draw each fabric
  // panel once so there are no depth-sorting seams between strips.
  const controls = rim.map(([x, y]): Point => [
    peak[0] + (x - project(0, 0, 0)[0]) / 2,
    peak[1] + y / 2,
  ])
  for (let i = 0; i < 8; i++) {
    const next = (i + 1) % 8
    const light = Math.cos(turn + ((i + 0.5) * Math.PI) / 4 + 1.6)
    const cloth = ctx.createLinearGradient(
      ...peak,
      (rim[i][0] + rim[next][0]) / 2,
      (rim[i][1] + rim[next][1]) / 2,
    )
    cloth.addColorStop(0, `hsl(${48 + light * 4} 99% ${60 + light * 9}%)`)
    cloth.addColorStop(1, `hsl(${45 + light * 4} 99% ${48 + light * 9}%)`)
    ctx.fillStyle = ctx.strokeStyle = cloth
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(...peak)
    ctx.quadraticCurveTo(...controls[i], ...rim[i])
    ctx.lineTo(...rim[next])
    ctx.quadraticCurveTo(...controls[next], ...peak)
    ctx.fill()
    ctx.stroke()
  }
  for (let i = 0; i < 8; i++) {
    ctx.beginPath()
    ctx.moveTo(...peak)
    ctx.quadraticCurveTo(...controls[i], ...rim[i])
    ctx.strokeStyle = '#ac650965'
    ctx.stroke()
    line([rim[i], rim[(i + 1) % 8]], 2, '#ffda46')
  }
  line([peak, project(0, 0, 0.51)], radius * 0.048, '#3b2511')
  ctx.restore()
}

export function reflection(
  ctx: Brush,
  source: HTMLCanvasElement | OffscreenCanvas,
  water: number,
  opacity: number,
  width = 1600,
) {
  ctx.save()
  ctx.globalAlpha = opacity
  for (let y = 0; y < 900 - water; y += 3) {
    const shift = Math.sin(y * 12) * 5 + Math.sin(y * 0.32) * 3
    ctx.drawImage(
      source,
      0,
      ((water - y - 3) * source.height) / 900,
      source.width,
      (3 * source.height) / 900,
      shift,
      water + y,
      width,
      3,
    )
  }
  ctx.restore()
}

export function renderRoll(
  canvas: HTMLCanvasElement | OffscreenCanvas,
  reduced: boolean,
  schedule: (cb: FrameRequestCallback) => void,
) {
  const ctx = canvas.getContext('2d') as Brush | null
  if (!ctx) return
  // Only redraw the rectangle swept by the canopy and its reflection.
  const scale = canvas.width / 720
  const layer =
    'ownerDocument' in canvas
      ? document.createElement('canvas')
      : new OffscreenCanvas(canvas.width, canvas.height)
  layer.width = canvas.width
  layer.height = canvas.height
  const brush = layer.getContext('2d')!
  brush.scale(scale, scale)
  brush.translate(-400, 0)
  ctx.scale(scale, scale)
  const start = performance.now()
  const frame = (now: number) => {
    const t = reduced ? 0 : Math.max(0, Math.min(1, (now - start) / introDuration))
    brush.clearRect(400, 0, 720, 900)
    drawCanopy(brush, t)
    ctx.clearRect(0, 0, 720, 900)
    ctx.drawImage(layer, 0, 0, 720, 900)
    reflection(ctx, layer, 655, 0.24, 720)
    if (!reduced && t < 1) schedule(frame)
  }
  frame(start)
}
