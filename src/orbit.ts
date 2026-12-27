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
  return touch && Math.abs(dy) > Math.abs(dx) ? 'zoom' : 'turn'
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

// Scale by the ratio between fingers so the gesture has the same sensitivity
// on different phones. Ignore small two-finger placement adjustments.
export function createPinch() {
  let distance = 0
  let fresh = true
  return {
    start(gap: number) {
      distance = gap
      fresh = true
    },
    move(gap: number) {
      if (!distance || (fresh && Math.abs(gap - distance) < 5)) return
      const delta = Math.log(Math.max(24, gap) / Math.max(24, distance)) * 200
      distance = gap
      if (!delta) return
      const step = { delta, fresh }
      fresh = false
      return step
    },
    end() {
      distance = 0
    },
  }
}
