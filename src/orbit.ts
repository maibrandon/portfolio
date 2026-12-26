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
