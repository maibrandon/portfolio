import type { Ray, Vector3 } from 'three'

export type Seat = {
  x: number
  y: number
  z: number
  facing: number
  width: number
}

// Project onto the cushion rather than the street below it. Leave space
// beside both armrests, and ignore seats behind other solid objects.
export function pickSeat(
  seats: Seat[],
  ray: Ray,
  obstruction: number,
  point: Vector3,
) {
  if (ray.direction.y >= 0 || obstruction > 1.55) return
  for (const seat of seats) {
    const t = (seat.y - ray.origin.y) / ray.direction.y
    const z = ray.origin.z + ray.direction.z * t
    const dx = ray.origin.x + ray.direction.x * t - seat.x
    const half = seat.width / 2
    if (Math.abs(z - seat.z) > 0.64 || Math.abs(dx) > half) continue
    const x = seat.x + Math.max(0.55 - half, Math.min(dx, half - 0.55))
    point.set(x, seat.y, seat.z + 0.09 * seat.facing)
    return seat
  }
}
