// The main booth and its walking aisle stay fixed at the origin.
export const room = { left: -22, right: 20, back: -19, front: 7 }
export const width = room.right - room.left
export const depth = room.front - room.back
export const cx = room.left + width / 2
export const cz = room.back + depth / 2

const frontRow = room.front - 3.5
const backRow = room.back + 4
const middleRow = cz
const leftBay = room.left + 6
const innerBay = leftBay + 8
export const rearWindows = [leftBay, innerBay]
export const booths = [
  ...rearWindows.map((x) => [x, backRow, 0]),
  [room.left + 3.75, middleRow, Math.PI / 2],
  [innerBay - 1.15, 1.31, 0],
]
// Leave the front strip of floor clear of tables, chairs and pendants.
export const chairRadius = 1.67
export const dartTable = [15.65, 1.77]
export const darts = {
  boardX: room.right - 0.4,
  y: 3.34,
  z: room.front - 1.85,
  playerX: 13.05,
  playerZ: room.front - 2.08,
  floor: 0.116,
  playerScale: 1.44,
  chairAngle: (2 * Math.PI) / 3,
}
export const tables = [
  [leftBay, frontRow],
  [-10, middleRow],
  [-3, middleRow],
  [4, middleRow],
  [4, -12.5],
  [9, frontRow],
  dartTable,
]
export const pendants = [...booths, tables[4], tables[6]]
export const signX = (leftBay + innerBay) / 2
export const columnX = signX - 1.5
export const bar = { x: room.right - 6.5, z: room.back + 9, length: 14 }
// The return's outside edge lines up with the long counter's outer edge.
export const barEnd = {
  x: bar.x - 0.81 + 3.14,
  z: bar.z + bar.length / 2 + 0.14 + 0.81,
}

// Scaling an orthographic scene and compensating at the opening is
// equivalent to keeping the original fit and shortening the pullback.
// Keep all positions, lights and hit targets in the same world units.
export function boothZoom(
  w: number,
  h: number,
  fit: number,
  progress: number,
) {
  const close = Math.max(fit, w / 20)
  const opening = Math.min(w / 48, h / 26)
  const start = 0.21
  const initial = close * (opening / close) ** Math.min(start, progress)
  if (progress <= start) return initial

  // At full pullback show only 24% more than the desktop arrival shot.
  // Portrait has a little more pullback before reaching this point.
  const span = w < h ? 1.15 : 1.24
  const t = (progress - start) / (1 - start)
  return initial / span ** (t * (2 - t))
}

export const jukebox = { x: room.left + 1.6, z: 3.6 }
export const service = { x: bar.x - 1.46, z: bar.z + 2, top: 2.27 }

// The camera's local +Z points toward the viewer. Compare it with the
// inward-facing wall normal and restore all walls for the overhead plan.
export function wallOpacity(matrix: readonly number[], yaw: number) {
  const facing = matrix[8] * Math.sin(yaw) + matrix[10] * Math.cos(yaw)
  const overhead = smoothStep((matrix[9] - 0.76) / 0.21)
  return 1 - smoothStep(-facing / 0.2) * (1 - overhead)
}

function smoothStep(value: number) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}
