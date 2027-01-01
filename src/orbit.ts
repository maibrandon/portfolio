// Outside, approach and entry are separate gestures. Inside, pause at
// the widest view before counting any additional motion toward the exit.
export function createOrbitInput(overviewAngle = 0) {
  let yaw = 0
  let arc: ReturnType<typeof returnArc> | undefined
  let progress = 0
  let crossing = 0
  let blocked = false
  let reachedOverview = 0
  let lastPush = -Infinity
  return {
    get progress() {
      return progress
    },
    get yaw() {
      return yaw
    },
    turn(delta: number) {
      arc = undefined
      yaw = nearestAngle(0, yaw + delta)
      return yaw
    },
    reset(value = 0) {
      arc = undefined
      yaw = 0
      crossing = 0
      lastPush = -Infinity
      progress = value
      blocked = true
    },
    move(
      pixels: number,
      span: number,
      outside: boolean,
      fresh: boolean,
      pinch = false,
      now = performance.now(),
    ) {
      // Reversing always works immediately, even in the same pinch.
      if (!outside && progress === 1 && !blocked && pixels < 0) {
        if (now - reachedOverview < 450) return progress
        if (now - lastPush > 600 || (fresh && pinch)) crossing = 0
        lastPush = now
        // A single large wheel event must not carry the user outside.
        crossing += pinch ? -pixels : Math.min(-pixels, 120)
        if (crossing < (pinch ? 64 : 180)) return progress
        blocked = true
        return 'exit'
      }
      if (fresh) {
        crossing = 0
        blocked = false
      }
      if (!blocked) {
        if (!outside) {
          crossing = 0
          progress = Math.max(0, Math.min(1, progress - pixels / span))
          if (progress === 1) reachedOverview = now
          return progress
        }
        // Only desktop approach follows the return arc. A pinch changes
        // distance while the fingers independently control the heading.
        if (pinch) {
          arc = undefined
          crossing = 0
          const next = Math.max(0, Math.min(1, progress - pixels / span))
          yaw = nearestAngle(0, yaw + overviewAngle * (progress - next))
          progress = next
          return progress
        }
        if (pixels > 0 && !arc && Math.abs(yaw) > 0.001) {
          arc = returnArc(progress, yaw, overviewAngle)
        }
        if (arc) {
          crossing = 0
          const pose = arc(pixels / span)
          progress = pose.progress
          yaw = pose.yaw
          if (pose.atDoor) blocked = true
          if (pose.atDoor || pose.atStart) arc = undefined
        } else if (progress > 0 || pixels < 0) {
          crossing = 0
          progress = Math.max(0, Math.min(1, progress - pixels / span))
          if (progress === 0) blocked = true
        } else {
          crossing = Math.max(0, crossing + pixels)
          if (crossing >= 64) {
            blocked = true
            return 'enter'
          }
        }
      }
      return progress
    },
  }
}

// A half-width desktop drag (or several shorter phone drags) reveals the rear.
export function dragAngle(dx: number, width: number) {
  return (-dx * Math.PI * 2) / Math.max(640, Math.min(width, 1600))
}

export function nearestAngle(from: number, to: number) {
  return from + Math.atan2(Math.sin(to - from), Math.cos(to - from))
}

export function dragAxis(dx: number, dy: number, touch: boolean) {
  if (Math.hypot(dx, dy) < 5) return null
  return touch && Math.abs(dy) > Math.abs(dx) ? 'vertical' : 'horizontal'
}

// Capture the actual viewing angle, including the built-in overview rotation.
// Drive the curve by distance rather than time so reversal retraces it exactly.
function returnArc(start: number, offset: number, overviewAngle: number) {
  const heading = nearestAngle(0, offset + overviewAngle * start)
  const turn = Math.abs(heading) / Math.PI
  const length = Math.max(0.12, start, turn)
  let distance = 0
  return (delta: number) => {
    distance = Math.max(0, Math.min(length, distance + delta))
    const t = distance / length
    // Ease away from the wall on a close rear view. Hold the wider framing
    // until the door is coming into sight, then settle toward street level.
    const lift = 0.42 * (1 - start) * turn * Math.sin(Math.PI * t) ** 2
    const progress = start * (1 - t) * (1 + turn * t) + lift
    const angle = heading * (1 - t) * (1 - 0.5 * t)
    return {
      progress: t === 1 ? 0 : progress,
      yaw: t === 1 ? 0 : nearestAngle(0, angle - overviewAngle * progress),
      atDoor: t === 1,
      atStart: t === 0,
    }
  }
}

type Contact = Pick<Touch, 'identifier' | 'clientX' | 'clientY'>

function pair(a: Contact, b: Contact) {
  // TouchList order is not guaranteed. Keep the vector direction stable.
  if (a.identifier > b.identifier) [a, b] = [b, a]
  const dx = b.clientX - a.clientX
  const dy = b.clientY - a.clientY
  return {
    dx,
    dy,
    angle: Math.atan2(dy, dx),
    gap: Math.max(24, Math.hypot(dx, dy)),
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
  }
}

export const pinchSpan = 200
export function createTwoFingerGesture() {
  let last: ReturnType<typeof pair> | undefined
  let axis = 0
  let zoomed = false
  let moving = false
  return {
    start(a: Contact, b: Contact) {
      last = pair(a, b)
      axis = last.angle
      zoomed = moving = false
    },
    move(a: Contact, b: Contact, width: number) {
      if (!last) return
      const next = pair(a, b)
      const angle = nearestAngle(last.angle, next.angle) - last.angle
      const dx = next.x - last.x
      const dy = next.y - last.y
      const pan = Math.hypot(dx, dy)
      const twist = Math.abs(angle) * last.gap
      const pinch = Math.abs(next.gap - last.gap)
      if (Math.max(twist, pinch, pan) < (moving ? 1 : 8)) return
      moving = true

      // Re-evaluate each sample so parallel drags can become twists or pinches.
      const parallel = pan > Math.max(twist, pinch)
      const turn = parallel
        ? dragAngle(dx, width)
        : twist > pinch * 0.08
          ? angle
          : 0

      // Straight opposing swipes widen the diagonal even without a pinch.
      // Measure travel along the finger axis at the start of the twist.
      const vx = next.dx - last.dx
      const vy = next.dy - last.dy
      const along = vx * Math.cos(axis) + vy * Math.sin(axis)
      const sideways = Math.abs(along) < Math.hypot(vx, vy) * 0.1
      const zoom =
        !parallel && pinch > twist * 0.08 && !(sideways && twist > 0.01)
          ? Math.log(next.gap / last.gap) * pinchSpan
          : 0
      const fresh = !zoomed
      if (zoom) {
        zoomed = true
        axis = next.angle
      }
      last = next
      return { turn, tilt: parallel ? dy : 0, zoom, fresh }
    },
    end() {
      last = undefined
    },
  }
}

// Offsets are radians relative to the authored view. Positive means a
// higher eye (smaller polar angle). Keep the same limits for every heading.
export function tiltLimits(base: number, minPolar = 0.16) {
  return {
    min: Math.min(0, base - 1.42),
    max: Math.max(0, base - minPolar),
  }
}

export function dragTilt(
  current: number,
  dy: number,
  height: number,
  limits = { min: -Math.PI / 2, max: Math.PI / 2 },
) {
  const clamp = (angle: number) =>
    Math.max(limits.min, Math.min(limits.max, angle))
  // Rebase if an orbit or zoom narrowed the available range. Reversing
  // must respond immediately, even after dragging far beyond a stop.
  return clamp(clamp(current) + (dy * 1.25) / Math.max(440, height))
}

export function tiltedPolar(
  base: number,
  tilt: number,
  bounds = tiltLimits(base),
) {
  const { min, max } = bounds
  const limit = tilt > 0 ? max : -min
  const distance = Math.min(Math.abs(tilt), limit)
  // Ease only the final few degrees, leaving the middle linear.
  const zone = Math.min(0.08, limit / 2)
  if (!zone || distance <= limit - zone)
    return base - Math.sign(tilt) * distance
  const t = (distance - limit + zone) / zone
  return base - Math.sign(tilt) * (distance + zone * t * t * (1 - t))
}

// Ease existing tilt into the plan only while zooming out. A drag at any
// fixed zoom, including the top-down endpoint, keeps its full sensitivity.
export function planBlend(progress: number) {
  const t = Math.max(0, Math.min(1, (progress - 0.8) / 0.2))
  return t * t * (3 - 2 * t)
}

export function zoomTilt(tilt: number, from: number, to: number) {
  if (to <= from || to <= 0.8) return tilt
  if (to === 1) return 0
  const remaining = 1 - planBlend(from)
  return remaining > 0 ? tilt * ((1 - planBlend(to)) / remaining) : 0
}
