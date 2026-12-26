// Progress runs from the front door (0) to the complete miniature (1).
// One gesture may approach the door or cross it, never both.
export function createOrbitInput() {
  let progress = 0
  let crossing = 0
  let blocked = false
  return {
    reset(value = 0) {
      progress = value
      blocked = true
    },
    move(pixels: number, span: number, outside: boolean, fresh: boolean) {
      if (fresh) {
        crossing = 0
        blocked = false
      }
      if (!blocked) {
        if (outside && (progress > 0 || pixels < 0)) {
          crossing = 0
          progress = Math.max(0, Math.min(1, progress - pixels / span))
          if (progress === 0) blocked = true
        } else {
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
