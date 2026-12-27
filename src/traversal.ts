type XZ = { x: number; z: number }
type Height = (x: number, z: number, seconds: number) => number

// Measure distance along the sidewalk route once. Sample the same route
// ahead and behind the feet to find takeoff and landing, including traffic.
export function traversal(
  drop: XZ & { y: number },
  points: XZ[],
  speed: number,
  height: Height,
  crossingDelay?: (from: XZ, to: XZ, start: number, span: number) => number,
) {
  const segments: {
    from: XZ
    dx: number
    dz: number
    start: number
    span: number
    distance: number
    length: number
    yaw: number
  }[] = []
  let duration = 0,
    distance = 0,
    from = drop as XZ
  for (const to of points) {
    const dx = to.x - from.x,
      dz = to.z - from.z
    const length = Math.hypot(dx, dz)
    if (length < 0.001) continue
    const pace = distance === 0 && drop.y > 0.3 ? Math.min(speed, 3.6) : speed
    const span = length / pace
    const wait = crossingDelay?.(from, to, duration, span) ?? 0
    if (wait > 0) {
      segments.push({
        from,
        dx: 0,
        dz: 0,
        start: duration,
        span: wait,
        distance,
        length: 0,
        yaw: Math.atan2(dx, dz),
      })
      duration += wait
    }
    segments.push({
      from,
      dx,
      dz,
      start: duration,
      span,
      distance,
      length,
      yaw: Math.atan2(dx, dz),
    })
    duration += span
    distance += length
    from = to
  }
  const gravity = 20
  const end = duration
  // Allow the descent to finish even on short horizontal routes.
  duration = Math.max(duration, Math.sqrt(Math.max(0, drop.y) / gravity))
  const pos = { x: drop.x, z: drop.z, distance: 0, yaw: 0, waiting: false }
  function locate(t: number) {
    for (let i = segments.length - 1; i >= 0; i--) {
      const segment = segments[i]
      if (t < segment.start && i) continue
      const fraction = Math.max(
        0,
        Math.min(1, (t - segment.start) / segment.span),
      )
      pos.x = segment.from.x + fraction * segment.dx
      pos.z = segment.from.z + fraction * segment.dz
      pos.distance = segment.distance + fraction * segment.length
      pos.yaw = segment.yaw
      pos.waiting = !segment.length
      break
    }
  }
  const step = Math.min(0.032, 0.14 / speed)
  function sample(t: number) {
    locate(t)
    const { x, z, distance, yaw, waiting } = pos
    const floor = height(x, z, 0)
    let y = Math.max(floor, drop.y - gravity * t * t)
    // A parabolic arc clears each lip, with a little upward push at takeoff.
    for (const direction of [-1, 1]) {
      let previous = floor
      for (let dt = step; dt <= 1.25; dt += step) {
        const offset = dt * direction
        if (t + offset < 0 || (direction === 1 && t + offset > end)) break
        locate(t + offset)
        const h = height(pos.x, pos.z, offset)
        if (Math.abs(previous - h) > 0.35) {
          const top = Math.max(h, previous)
          const kick = Math.min(0.62, Math.abs(previous - h) * 0.5)
          y = Math.max(y, top + kick - gravity * (dt - step) ** 2)
        }
        previous = h
      }
    }
    return { x, z, y, floor, distance, yaw, waiting }
  }
  // The destination may sit right below the ledge. Keep the last X/Z
  // position until the feet have actually reached the ground.
  for (let i = 0; i < 40; i++) {
    const last = sample(duration)
    if (last.y - last.floor < 0.01) break
    duration += 0.032
  }
  return { duration, sample }
}
