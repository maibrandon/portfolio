const ease = (x: number) => {
  const t = Math.max(0, Math.min(x, 1))
  return t * t * (3 - 2 * t)
}

// Walk a half lap, linger near the middle, then turn around at the end.
// Both lanes share a clock so the neighbours always meet at the same spot.
export function stroll(
  seconds: number,
  lane: number,
  dog = false,
  shop = false,
) {
  const distance = dog ? 32 : shop ? 8 : 16
  const duration = distance / 1.6
  const half = duration + 3
  const t = seconds % half
  const direction = Math.floor(seconds / half) % 2 ? -lane : lane
  const pauseAt = duration / 2 - (dog ? 2 : 0.45)
  const hold = Math.min(2, Math.max(0, t - pauseAt))
  const travel = Math.min(duration, t - hold) * 1.6
  const turn = ease(t - duration - 2)
  const hello =
    ease((t - pauseAt + 0.5) * 2) * (1 - ease((t - pauseAt - 2) * 2))
  const wave =
    ease((hold - 0.25 * (lane + 1)) * 3) * (1 - ease((hold - 1.65) * 3))
  return {
    x: direction * (travel - distance / 2),
    // Window shoppers turn toward the storefront on both passes.
    yaw: shop
      ? direction * (Math.PI / 2 - Math.PI * turn + (Math.PI / 2) * hello)
      : direction *
        (Math.PI / 2 - Math.PI * turn + (dog ? 0 : lane * 0.62 * hello)),
    step: direction * Math.sin((travel * Math.PI) / 0.5) * (1 - hello),
    wave: shop ? 0 : wave * (2.2 + 0.46 * Math.sin(hold * 10)),
    sniff: hello,
    travel,
  }
}

// Background pedestrians walk a sidewalk segment end to end. Motion is a
// trapezoid velocity profile per pass: accelerate out, cruise, decelerate
// into the end, then a planted turn during a short dwell — no translation
// while rotating. `blend` runs 0 (facing along +axis) to 1 (facing back)
// and only changes during the dwell. Stride phase is tied to distance
// travelled, and step amplitude scales with instantaneous speed, so feet
// do not slide through acceleration or the turn.
export function backgroundStroll(
  length: number,
  phase: number,
  speed: number,
  seconds: number,
) {
  const ramp = 0.65 // seconds to accelerate / decelerate
  const dwell = 0.85 // planted-turn pause at each end
  // Distance covered while ramping (average speed is half of cruise).
  const rampDistance = (speed * ramp) / 2
  const cruiseDistance = Math.max(0, length - 2 * rampDistance)
  const cruiseTime = cruiseDistance / speed
  const passTime = 2 * ramp + cruiseTime
  const halfCycle = passTime + dwell
  const cycle = 2 * halfCycle
  // Phase is a distance offset; convert to a time offset at cruise speed
  // so walkers stay distributed along their segment at first paint.
  const t = (((phase / speed + seconds) % cycle) + cycle) % cycle
  const returning = t >= halfCycle
  const local = returning ? t - halfCycle : t

  let travelled: number
  let velocity: number
  let blend: number
  if (local < passTime) {
    blend = returning ? 1 : 0
    if (local < ramp) {
      const u = local / ramp
      travelled = rampDistance * u * u
      velocity = speed * u
    } else if (local < ramp + cruiseTime) {
      travelled = rampDistance + speed * (local - ramp)
      velocity = speed
    } else {
      const u = (local - ramp - cruiseTime) / ramp
      travelled =
        rampDistance + cruiseDistance + rampDistance * (2 * u - u * u)
      velocity = speed * (1 - u)
    }
  } else {
    // Planted at the end: position fixed, facing eases around.
    travelled = length
    velocity = 0
    const turn = ease((local - passTime) / dwell)
    blend = returning ? 1 - turn : turn
  }
  const offset = returning ? length - travelled : travelled
  // Cumulative distance drives stride phase across passes and dwells.
  const distance =
    (returning ? length : 0) + travelled + Math.floor(t / cycle) * 2 * length
  return {
    offset,
    blend,
    velocity: velocity / speed,
    step:
      Math.sin((distance * Math.PI) / 0.5) *
      Math.min(1, velocity / speed + 0.15),
  }
}
