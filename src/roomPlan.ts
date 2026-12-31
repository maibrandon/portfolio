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

// Fit the rotated footprint at any aspect ratio. The border and margin
// rotate with the room so the corners stay visible throughout a turn.
export function planSize(yaw: number) {
  const x = Math.abs(Math.cos(yaw)),
    z = Math.abs(Math.sin(yaw))
  return {
    width: (width + 5) * x + (depth + 5) * z,
    height: (width + 5) * z + (depth + 5) * x,
  }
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

// Project each footprint onto the camera's horizontal and depth axes.
// Fade the whole building as its roof crosses the sightline to the pub.
export function buildingOpacity(
  matrix: readonly number[],
  lot: readonly [number, number, number, number, number],
) {
  const [x, z, width, depth, height] = lot
  const rightX = matrix[0],
    rightZ = matrix[2]
  // Keep the entire front approach (including the overview) unchanged.
  // The camera's right vector gives the heading independently of pitch.
  const turn = smoothStep((Math.cos(0.5) - rightX) / 0.1)
  if (!turn) return 1
  const along = z * rightX - x * rightZ
  if (along <= 0) return 1
  const side =
    Math.abs(x * rightX + z * rightZ) -
    (width * Math.abs(rightX) + depth * Math.abs(rightZ)) / 2
  const near = along - (width * Math.abs(rightZ) + depth * Math.abs(rightX)) / 2
  const roof = height * Math.hypot(matrix[8], matrix[10]) - near * matrix[9]
  return 1 - turn * smoothStep((7 - side) / 3) * smoothStep((roof + 1) / 3)
}
