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
const speed = 3.05
const pause = 3.4
export function smooth(x: number) {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}
export function turn(from: number, to: number, t: number) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from)) * t
}
export function chairOffset(p: Person, active: Person) {
  if (p === active) return p.z ? [Math.sign(p.x) * 1.03, 0] : [0, -1.26]
  if (active.z) return [0, 0]
  if (p.name === 'Robin' && active.name === 'Marshall') return [0, -2.14]
  if (p.z && Math.sign(p.x) === (active.x < 0 ? -1 : 1))
    return [Math.sign(p.x) * 1.18, 1.04]
  return [0, 0]
}

export function barTrip(p: Person, service: { x: number; z: number }) {
  const side = p.x < 0 ? -1 : 1
  const path: Point[] = [[p.x, p.z]]
  if (!p.z) path.push([side * 3.12, 0], [side * 3.14, 0.65])
  if (side < 0)
    path.push([-3.1, 4.42], [-2.52, 5.55], [5.56, 5.55], [6.18, 4.36])
  else path.push([4.95, 1.05], [6.22, 0.72])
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
  const meet = arrival - 2.21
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
    const distance = Math.max(0, Math.min(length, (elapsed - 1.25) * speed))
    const before = at(distance - 0.7),
      after = at(distance + 0.7)
    const heading = Math.atan2(after.x - before.x, after.z - before.z)
    const order = local - arrival
    const reverse = smooth((order - pause + 0.82) / 0.82)
    const stand = smooth((elapsed - 0.4) / 0.77)
    const seated = -p.x * 0.285
    const angle = turn(
      seated,
      heading + Math.PI * reverse,
      smooth((elapsed - 0.53) / 0.72),
    )
    const position = at(distance)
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
      slide: smooth(elapsed / 0.74),
      clear:
        smooth(elapsed / 0.82) *
        (1 - smooth((distance - (p.x <= 0 ? 5.9 : 3.6)) / 2)),
      swing:
        (hold
          ? 1 - smooth((since + 0.3) / 0.3) + smooth((since - hold) / 0.3)
          : 1) *
        Math.sin(distance * 4.2) *
        Math.min(1, distance * 2, (length - distance) * 2),
    }
  }
  return { sample, duration, arrival: arrival + hold, meet }
}
