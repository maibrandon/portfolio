type Point = { x: number; z: number }
type Ground = (x: number, z: number) => number

// Reject climbs and intermediate perches. Try a continuous descent only
// if a lower surface (e.g. an awning) surrounds the entire drop.
function clear(a: Point, b: Point, height: Ground, stepped = false) {
  const dx = b.x - a.x,
    dz = b.z - a.z
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.1))
  let level = height(a.x, a.z)
  for (let i = 1; i <= count; i++) {
    const h = height(a.x + (dx * i) / count, a.z + (dz * i) / count)
    if (h > level + 0.25 || (!stepped && h > 0.25 && level - h > 0.35))
      return false
    level = h
  }
  return true
}

// Only search on release and only for obstructed legs of the sidewalk
// route. The street map already includes a margin for the character.
function detour(a: Point, b: Point, height: Ground, stepped: boolean) {
  const margin = 20 // half-unit cells
  const dx = Math.round((b.x - a.x) * 2),
    dz = Math.round((b.z - a.z) * 2)
  const width = Math.abs(dx) + 2 * margin + 1
  const size = width * (Math.abs(dz) + 2 * margin + 1)
  const x0 = margin - Math.min(0, dx),
    z0 = margin - Math.min(0, dz)
  const start = x0 + z0 * width
  const previous = new Int32Array(size).fill(-1)
  const queue = new Int32Array(size)
  const point = (id: number) => ({
    x: a.x + ((id % width) - x0) / 2,
    z: a.z + (Math.floor(id / width) - z0) / 2,
  })
  previous[start] = start
  queue[0] = start
  let tail = 1
  for (let i = 0; i < tail; i++) {
    const id = queue[i],
      p = point(id)
    if (
      Math.hypot(p.x - b.x, p.z - b.z) < 0.8 &&
      clear(p, b, height, stepped)
    ) {
      // Remove grid corners with unobstructed lines of sight.
      const route = [b]
      let last = p
      for (let j = id; j !== start; j = previous[j]) {
        const next = point(previous[j])
        if (!clear(next, route[0], height, stepped)) route.unshift(last)
        last = next
      }
      return route
    }
    for (const next of [id - 1, id + 1, id - width, id + width]) {
      if (previous[next] !== -1 || Math.abs((next % width) - (id % width)) > 1)
        continue
      if (!clear(p, point(next), height, stepped)) continue
      previous[next] = id
      queue[tail++] = next
    }
  }
}

export function groundRoute(drop: Point, points: Point[], height: Ground) {
  const route: Point[] = []
  let from = drop
  for (const to of points) {
    // A curb waypoint can coincide with a tree. It is never a destination.
    if (to !== points.at(-1) && height(to.x, to.z) > 0.25) continue
    if (clear(from, to, height)) route.push(to)
    else
      route.push(
        ...(detour(from, to, height, false) ??
          detour(from, to, height, true) ?? [to]),
      )
    from = to
  }
  return route
}

// Choose a gap at the curb. Keep live clearance in traversal for surprises
// such as a user pausing the return with a tap while traffic keeps moving.
export function crossingDelay(
  from: Point,
  to: Point,
  start: number,
  span: number,
  height: (x: number, z: number, time: number) => number,
) {
  if (Math.min(from.z, to.z) > 8 || Math.max(from.z, to.z) < 18) return 0
  for (let wait = 0; wait <= 4; wait += 0.125) {
    let safe = true
    for (let i = 1; i < 40; i++) {
      const t = i / 40
      const x = from.x + (to.x - from.x) * t,
        z = from.z + (to.z - from.z) * t
      if (height(x, z, start + wait + span * t) > 0.25) {
        safe = false
        break
      }
    }
    if (safe) return wait
  }
  return 0
}
