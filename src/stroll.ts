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

// Background pedestrians walk a sidewalk segment end to end and turn around,
// with no greeting pause. `blend` runs 0 (facing along +axis) to 1 (facing
// back), easing through each turn; steps settle while turning.
export function backgroundStroll(
  length: number,
  phase: number,
  speed: number,
  seconds: number,
) {
  const cycle = 2 * length
  const travelled = phase + speed * seconds
  const s = ((travelled % cycle) + cycle) % cycle
  const offset = s < length ? s : cycle - s
  const turn = 1.6
  const blend =
    s < length
      ? ease((s - (length - turn)) / turn)
      : 1 - ease((s - (cycle - turn)) / turn)
  const turning = Math.sin(blend * Math.PI)
  return {
    offset,
    blend,
    step: Math.sin((travelled * Math.PI) / 0.5) * (1 - turning),
  }
}
