export const releaseTime = 1.52
export const flightTime = 0.52
export const shoulder = { x: -0.37, y: 1.026 }
export const upperLength = 0.29
export const foreLength = 0.3

function ease(t: number) {
  const u = Math.min(1, Math.max(0, t))
  return u * u * (3 - 2 * u)
}

export function throwingArm(t: number) {
  const ready = ease(t / 0.85)
  const drive = ease((t - 1.31) / 0.29)
  const extend = ease((t - 1.38) / 0.43)
  const lower = ease((t - 2.05) / 0.95)
  const upper = -0.56 - 1.01 * ready - 0.69 * drive + 1.7 * lower
  const fore = -1.14 - 1.84 * ready + 1.22 * extend + 0.62 * lower
  return {
    upper,
    elbow: fore - upper,
    forward: -upperLength * Math.sin(upper) - foreLength * Math.sin(fore),
    height:
      shoulder.y - upperLength * Math.cos(upper) - foreLength * Math.cos(fore),
  }
}

export function dartPose(
  t: number,
  d: {
    playerX: number
    playerScale: number
    boardX: number
    y: number
    z: number
    playerZ: number
    floor: number
  },
  dy: number,
  dz: number,
) {
  const hand = throwingArm(Math.min(t, releaseTime))
  const flight = Math.min(1, Math.max(0, (t - releaseTime) / flightTime))
  const height = d.floor + hand.height * d.playerScale
  const forward = d.playerX + hand.forward * d.playerScale
  const side = d.playerZ - shoulder.x * d.playerScale
  const reach = d.boardX - forward
  const rise = d.y + dy - height
  const arc = 1.8
  const pitch = Math.atan2(rise + arc, reach)
  const x = forward + 0.28 * Math.cos(pitch)
  const y = height + 0.28 * Math.sin(pitch)
  return {
    flight,
    x: x + (d.boardX - x) * flight,
    y: y + (d.y + dy - y) * flight + arc * flight * (1 - flight),
    z: side + (d.z + dz - side) * flight,
    pitch: Math.atan2(d.y + dy - y + arc * (1 - 2 * flight), d.boardX - x),
  }
}
