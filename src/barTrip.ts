import type { Person } from './world'

export const orderQueue = [
  'Ted',
  'Robin',
  'Barney',
  'Lily',
  'Marshall',
] as const
export const doorway = { x: 0, z: -15.6 }
export const firstOrder = 10
export const restBetweenOrders = 32
type Point = [number, number]
const speed = 3.6
const pause = 3.4
export function smooth(x: number) {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
export function turn(from: number, to: number, t: number) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * t
}
export function chairOffset(p: Person, active: Person) {
  if (p !== active) return [0, 0]
  if (p.name === 'Marshall') return [-1.23, -2.15]
  return p.z ? [Math.sign(p.x) * 1.68, 0] : [0, -1.75]
}

// Pivot on the cushion, plant both feet outside the side edge, then rise
// over those feet. Reverse the sequence after the returning guest passes.
export function seatFacing(p: Person) {
  return Math.atan2(-p.x, 2.65 - p.z)
}
export function makeRoom(
  p: Person,
  active: Person,
  elapsed: number,
  scale: number,
) {
  const middle = active.name === 'Marshall' && p.name === 'Robin'
  const end =
    !active.z && p.z !== 0 && Math.sign(p.x) === (active.x < 0 ? -1 : 1)
  const time =
    middle || end
      ? Math.min(elapsed, (active.name === 'Marshall' ? 5.25 : 4.5) - elapsed)
      : 0
  const pivot = smooth(time / 0.38)
  // Clear the cushion before dropping from seat height to floor height.
  const shift = smooth((time - 0.38) / 0.56)
  // Keep the coat hem and cuffs above the cushion through the first step.
  const stride = smooth((time - 0.72) / 0.36)
  const stand = smooth((stride - 0.46) / 0.54)
  const step = smooth((time - 1.08) / (middle ? 0.83 : 0.36))
  const side = Math.sign(p.x)
  const facing = seatFacing(p)
  const aisle = facing + (side * Math.PI) / 2
  const seated = -p.x * 0.285
  const angle = turn(seated, aisle, pivot)
  const planted = 0.67 * scale * shift
  const x =
    p.x +
    Math.sin(aisle) * planted +
    (middle ? 0.8 : side < 0 ? 0.25 : 0.1) * stride
  const z = p.z + Math.cos(aisle) * planted + (middle ? -0.19 : 0.61) * stride
  // Robin needs to round the outside corner of her seat before heading back.
  const back = middle ? smooth((time - 1.05) / 0.86) : step
  return {
    stand,
    x: x + (p.x + (middle ? 2.72 : side < 0 ? 0.28 : 0.42) - x) * step,
    z: z + (p.z + (middle ? -1.92 : 1.56) - z) * back,
    angle: turn(angle, middle ? 2.45 : seated - side * 0.88, step),
    legYaw: (facing - seated) * (1 - pivot),
    legReach: 0.67 * (1 - shift) + 0.11 * Math.sin(pivot * Math.PI),
    swing: Math.sin(step * Math.PI * (middle ? 4 : 2)) * 0.68,
  }
}

export function seatTransfer(
  p: Person,
  scale: number,
  frame: { push: number; shift: number; stand: number; plant: number },
) {
  const facing = seatFacing(p)
  const reach = 0.67 * (1 - frame.shift)
  const back = reach * scale * frame.push
  const lower = (1.01 / scale - 0.4) * frame.plant * (1 - frame.stand)
  return {
    dx: -Math.sin(facing) * back,
    dz: -Math.cos(facing) * back,
    reach,
    lower,
  }
}

export function barTrip(p: Person, service: { x: number; z: number }) {
  const path: Point[] = [[p.x, p.z]]
  if (p.x < 0) {
    if (!p.z) path.push([-5.08, 0.05], [-5.08, 4.15], [-4.35, 5.55])
    else path.push([-3.1, 4.42], [-2.52, 5.55])
    path.push([5.56, 5.55], [6.18, 4.36])
  } else {
    if (p.name === 'Marshall')
      path.push([0.83, -1.72], [2.35, -1.75], [3.52, 0])
    if (p.z) path.push([3.78, 0.04])
    path.push([5.21, 0.04], [6.22, 0.04])
  }
  path.push(
    [6.88, -1.3],
    [7.95, -6.96],
    [8.96, service.z],
    [service.x, service.z],
  )
  const segments = path.slice(1).map(([x, z], i) => {
    const [a, b] = path[i]
    return { a, b, dx: x - a, dz: z - b, length: Math.hypot(x - a, z - b) }
  })
  const length = segments.reduce((n, s) => n + s.length, 0)
  const arrival = 1.25 + length / speed
  const hold = p.name === 'Ted' ? 3.85 : 0
  const meet = arrival - 6.74 / speed
  const duration = arrival * 2 + pause + hold
  function at(distance: number) {
    let d = Math.min(length, Math.max(0, distance))
    for (const s of segments) {
      if (d <= s.length)
        return {
          x: s.a + (s.dx * d) / s.length,
          z: s.b + (s.dz * d) / s.length,
        }
      d -= s.length
    }
    return service
  }
  function sample(time: number) {
    const since = time - meet
    const look = hold ? smooth(since / 0.55) - smooth((since - 3.02) / 0.62) : 0
    const shy = hold
      ? smooth((since - 3.1) / 0.42) - smooth((since - 3.76) / 0.55)
      : 0
    const local = time - Math.min(hold, Math.max(0, since))
    const elapsed = Math.min(local, duration - time)
    const travel = Math.max(0, Math.min(length, (elapsed - 1.25) * speed))
    const edge = Math.min(travel, length - travel)
    const ramp = Math.min(1, edge / 0.65)
    const distance =
      travel + Math.sign(travel - length / 2) * edge * (1 - ramp) ** 2
    const before = at(distance - 0.7),
      after = at(distance + 0.7)
    const heading = Math.atan2(after.x - before.x, after.z - before.z)
    const order = local - arrival
    const reverse = smooth((order - pause + 0.82) / 0.82)
    // Push the chair back first, then stand and turn into the aisle.
    const slide = smooth(elapsed / 0.68)
    const push = smooth(elapsed / 0.46)
    const shift = smooth((elapsed - 0.4) / 0.48)
    const plant = smooth((elapsed - 0.24) / 0.26)
    const lean =
      smooth((elapsed - 0.26) / 0.35) - smooth((elapsed - 0.61) / 0.36)
    const stand = smooth((elapsed - 0.66) / 0.31)
    const seated = -p.x * 0.285
    const angle = turn(
      seated,
      heading + Math.PI * reverse,
      smooth((elapsed - 0.9) / 0.35),
    )
    // Smooth corners over a short stride without shifting either endpoint.
    const position = at(distance)
    const radius = Math.min(0.54, distance, length - distance)
    const a = at(distance - radius),
      b = at(distance + radius)
    position.x = (2 * position.x + a.x + b.x) / 4
    position.z = (2 * position.z + a.z + b.z) / 4
    const bearing = Math.atan2(position.x - doorway.x, position.z - doorway.z)
    const glance = turn(angle, bearing + Math.PI, look) - angle
    return {
      ...position,
      angle: angle + 0.4 * glance,
      tedYaw: 0.6 * glance,
      tracyYaw: bearing * look,
      look,
      shy,
      stand,
      order,
      slide,
      shift,
      push,
      plant,
      lean,
      elapsed,
      swing:
        (hold
          ? 1 - smooth((since + 0.3) / 0.3) + smooth((since - hold) / 0.3)
          : 1) *
        Math.sin(distance * 3.5) *
        Math.min(1, distance * 2, (length - distance) * 2),
    }
  }
  return { sample, duration, arrival: arrival + hold, meet }
}

// Each entry is one fifth of a pint, taken during a seated interval.
// The final fifth is reserved for just before the guest leaves for Carl.
type Guest = (typeof orderQueue)[number]
const earlySips: Record<Guest, [round: number, seconds: number][]> = {
  Ted: [[0, 0.5]],
  Robin: [
    [0, 5],
    [1, 11],
  ],
  Barney: [
    [1, 3],
    [1, 21],
    [2, 14],
  ],
  Lily: [
    [1, 7],
    [1, 25],
    [2, 19],
    [3, 10],
  ],
  Marshall: [
    [1, 16],
    [2, 6],
    [3, 21],
  ],
}
export const sipDuration = 2.2
export function round(index: number) {
  const departure = index === 0 ? firstOrder : restBetweenOrders
  const sips = orderQueue.flatMap((name, turnIndex) => {
    const early = earlySips[name]
    const events = early.flatMap(([interval, start], i) =>
      interval === index
        ? [{ name, start, remaining: early.length + 1 - i, first: i === 0 }]
        : [],
    )
    if (turnIndex === index)
      events.push({
        name,
        start: departure - sipDuration - 1,
        remaining: 1,
        first: early.length === 0,
      })
    return events
  })
  return { sips, departure }
}
export function sipPose(time: number, remaining: number) {
  return sipMotion(time / sipDuration, remaining, 5)
}

function sipMotion(t: number, remaining: number, portions: number) {
  return {
    lift: smooth(t / 0.32) - smooth((t - 0.68) / 0.32),
    tilt: smooth((t - 0.26) / 0.16) - smooth((t - 0.58) / 0.14),
    level: (remaining - smooth((t - 0.36) / 0.28)) / portions,
  }
}

// Four banquette patrons, the customer at the counter and the darts spectator. Times in seconds.
export const regularDrinks = [
  { tenths: 10, first: 14, interval: 34 },
  { tenths: 8, first: 23, interval: 38 },
  { tenths: 9, first: 4, interval: 33 },
  { tenths: 10, first: 17, interval: 35 },
  { tenths: 8, first: 10, interval: 41 },
  { tenths: 9, first: 15, interval: 37 },
] as const
export const regularSipDuration = 3.4
export function regularSip(time: number, remaining: number) {
  return sipMotion(time / regularSipDuration, remaining, 10)
}
