import { introDuration } from '../../src/introTiming.ts'
// Orthographic projection in a 1600 × 900 frame. Keep the intro independent
// of the lazy WebGL bundle so the same shot works without a GPU.
type Point = [number, number]
type Brush = CanvasRenderingContext2D

const phase = (t: number, start: number, end: number) =>
  Math.min(1, Math.max(0, (t - start) / (end - start)))

function ease(t: number) {
  return t * t * (3 - 2 * t)
}

// A breeze arriving from the right catches the canopy just as it rolls to rest.
function breeze(ctx: Brush, t: number) {
  ctx.save()
  const gust = phase(t, 0.12, 0.94)
  ctx.globalAlpha = 0.38 * Math.sin(Math.PI * gust) ** 2
  ctx.lineCap = 'round'
  for (const [i, y] of [520, 565, 460].entries()) {
    const front = phase(t, 0.17 + i * 0.046, 0.84 + i * 0.05)
    // Let the tail catch the head so each wisp draws on and trails away.
    const start = front ** 1.65
    const end = 1 - (1 - front) ** 1.55
    ctx.beginPath()
    for (let j = 0; j <= 100; j++) {
      const u = start + ((end - start) * j) / 100
      const curl = i === 0 ? ease(phase(u, 0.43, 0.66)) * 2 * Math.PI : 0
      const x = 1370 - 1240 * u + 91 * Math.sin(curl)
      const h = y + 70 * Math.sin(5 * u + i * 0.48) - (290 - i * 37) * u * u
      ctx.lineTo(x, h - 50 * (1 - Math.cos(curl)))
    }
    ctx.strokeStyle = i === 0 ? '#ffedbf9c' : '#ffedbf64'
    ctx.lineWidth = i === 0 ? 2.6 : 1.7
    ctx.stroke()
  }
  ctx.restore()
}

// Use a fixed path per leaf so exported frames stay deterministic.
function leaves(ctx: Brush, t: number) {
  for (let i = 0; i < 3; i++) {
    const u = phase(t, 0.12 + i * 0.095, 0.79 + i * 0.08)
    if (!u || u === 1) continue
    const angle = u * 8 + i * 2.4
    ctx.save()
    ctx.globalAlpha = 0.55 * Math.sin(Math.PI * u) ** 0.7
    ctx.translate(
      1340 - 1270 * u + 48 * Math.cos(angle),
      502 + 64 * Math.sin(angle) - (245 + (i % 3) * 95) * u * u,
    )
    ctx.rotate(0.5 + 0.9 * Math.sin(angle) + Math.PI * u)
    ctx.scale(0.65 + (i % 3) * 0.2, Math.cos(angle * 1.5))
    ctx.fillStyle = ['#dda348', '#ca6531', '#fac75e'][i % 3]
    ctx.beginPath()
    ctx.moveTo(-15, 0)
    ctx.quadraticCurveTo(-2, -12, 15, 0)
    ctx.quadraticCurveTo(2, 13, -15, 0)
    ctx.fill()
    ctx.fillStyle = '#71311166'
    ctx.beginPath()
    ctx.moveTo(-15, 0)
    ctx.quadraticCurveTo(2, 13, 15, 0)
    ctx.fill()
    ctx.restore()
  }
}

function drawCanopy(ctx: Brush, t: number) {
  // Preserve the opening roll at its original speed.
  const seconds = (t * introDuration) / 1000
  const roll = 1 - (1 - phase(seconds, 0, 1.292)) ** 2
  // The breeze gently tips the canopy. A smaller wobble follows as it
  // rolls back onto the rim and recedes towards the far curb.
  const away = phase(seconds, 1, introDuration / 1000)
  const depth = ease(away)
  const rock = (start: number, end: number) =>
    Math.sin(Math.PI * phase(away, start, end)) ** 2
  const dip = rock(0, 0.65)
  const rebound = rock(0.43, 0.88)
  const wobble = rock(0.66, 1)
  const turn = 0.31 - 0.52 * roll + 1.55 * depth + 0.14 * dip
  const tilt = -0.46 - 0.5 * dip + 0.32 * rebound - 0.19 * wobble + 0.14 * depth
  const radius = (240 - 8 * roll) / (1 + 0.84 * depth)
  const x = 672 + 93 * roll - 65 * dip - 78 * depth + 22 * rebound
  const water = 655 - 76 * depth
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
    water -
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
  return water
}

function reflection(
  ctx: Brush,
  source: HTMLCanvasElement,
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

export async function prepare() {
  const image = new Image()
  image.src = new URL('./pub-street.jpg', import.meta.url).href
  await image.decode()
  function surface() {
    const canvas = document.createElement('canvas')
    canvas.width = 1920
    canvas.height = 1080
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.scale(1.2, 1.2)
    return ctx
  }
  const bg = surface(),
    layer = surface(),
    frame = surface()
  bg.fillStyle = '#1e1820'
  bg.fillRect(0, 0, 1600, 900)
  bg.globalAlpha = 0.63
  bg.drawImage(image, -4, -4, 1608, 536)
  bg.globalAlpha = 1
  reflection(bg, bg.canvas, 532, 0.52)
  const shade = bg.createLinearGradient(0, 520, 0, 900)
  shade.addColorStop(0, '#140e1600')
  shade.addColorStop(1, '#080609ce')
  bg.fillStyle = shade
  bg.fillRect(0, 520, 1600, 380)
  return (t: number) => {
    layer.clearRect(0, 0, 1600, 900)
    const water = drawCanopy(layer, t)
    frame.drawImage(bg.canvas, 0, 0, 1600, 900)
    breeze(frame, t)
    frame.drawImage(layer.canvas, 0, 0, 1600, 900)
    reflection(frame, layer.canvas, water, 0.24)
    leaves(frame, t)
    return frame.canvas.toDataURL('image/jpeg', 0.98).split(',')[1]
  }
}
