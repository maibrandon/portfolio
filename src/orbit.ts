// Progress runs from the front door (0) to the complete miniature (1).
// One gesture may approach the door or cross it, never both.
export function createOrbitInput(overviewAngle = 0) {
  let yaw = 0
  let arc: ReturnType<typeof returnArc> | undefined
  let progress = 0
  let crossing = 0
  let blocked = false
  return {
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
      progress = value
      blocked = true
    },
    move(
      pixels: number,
      span: number,
      outside: boolean,
      fresh: boolean,
      pinch = false,
    ) {
      if (fresh) {
        crossing = 0
        blocked = false
      }
      if (!blocked) {
        if (outside && pixels > 0 && !arc && Math.abs(yaw) > 0.001) {
          arc = returnArc(progress, yaw, overviewAngle)
        }
        if (outside && arc) {
          crossing = 0
          const pose = arc(pixels / span)
          progress = pose.progress
          yaw = pose.yaw
          if (pose.atDoor && !pinch) blocked = true
          if (pose.atDoor || pose.atStart) arc = undefined
        } else if (outside && (progress > 0 || pixels < 0)) {
          crossing = 0
          progress = Math.max(0, Math.min(1, progress - pixels / span))
          if (progress === 0 && !pinch) blocked = true
        } else if (!pinch || !outside) {
          crossing = Math.max(0, crossing + (outside ? pixels : -pixels))
          if (crossing >= 64) {
            blocked = true
            return outside ? 'enter' : 'exit'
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
    angle: Math.atan2(dy, dx),
    gap: Math.max(24, Math.hypot(dx, dy)),
    x: (a.clientX + b.clientX) / 2,
    y: (a.clientY + b.clientY) / 2,
  }
}

export const pinchSpan = 200
export function createTwoFingerGesture() {
  let last: ReturnType<typeof pair> | undefined
  let mode: 'pinch' | 'twist' | 'horizontal' | 'vertical' | undefined
  return {
    start(a: Contact, b: Contact) {
      last = pair(a, b)
      mode = undefined
    },
    move(a: Contact, b: Contact, width: number) {
      if (!last) return
      const next = pair(a, b)
      const angle = nearestAngle(last.angle, next.angle) - last.angle
      const dx = next.x - last.x
      const dy = next.y - last.y
      const fresh = !mode
      if (!mode) {
        // Compare travel in pixels. Opposing vertical swipes also widen the
        // gap, so lock the dominant motion until either finger lifts.
        const twist = Math.abs(angle) * last.gap
        const pinch = Math.abs(next.gap - last.gap)
        const pan = Math.hypot(dx, dy)
        if (Math.max(twist, pinch, pan) < 8) return
        if (pan > Math.max(twist, pinch))
          mode = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical'
        else mode = twist >= pinch ? 'twist' : 'pinch'
      }
      const previous = last
      last = next
      if (mode === 'pinch')
        return {
          type: 'zoom' as const,
          delta: Math.log(previous.gap / next.gap) * pinchSpan,
          fresh,
        }
      const delta =
        mode === 'twist'
          ? angle
          : dragAngle(mode === 'horizontal' ? dx : -dy, width)
      return { type: 'turn' as const, delta }
    },
    end() {
      last = undefined
      mode = undefined
    },
  }
}
