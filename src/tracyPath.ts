import { CatmullRomCurve3, Vector3 } from 'three'
import { doorway, smooth, turn, tracyOffset } from './barTrip.ts'
import { booths, service } from './roomPlan.ts'

export const entranceDuration = 5.6
export const seat = { x: booths[1][0] + 1.76, z: booths[1][1] + 1.28 }
export const tablePint = { x: seat.x - 0.88, y: 1.95, z: seat.z + 0.64 }
export const barSpot = {
  x: service.x + tracyOffset.x,
  z: service.z + tracyOffset.z,
}
const wall = { x: 3.17, z: -17.32 }
const edge = { x: seat.x - 0.36, z: tablePint.z + 0.96 }

// Ease only at the ends of each walk. Arc length drives both heading and stride.
export function route(points: number[][]) {
  const curve = new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x, 0, z)),
  )
  const length = curve.getLength()
  const strides = 2 * Math.round(length / 1.86)
  function sample(progress: number) {
    const t = Math.max(0, Math.min(1, progress))
    const ramp = 0.1
    const d =
      t < ramp
        ? (t * t) / (2 * ramp)
        : t > 1 - ramp
          ? 1 - ramp - (1 - t) ** 2 / (2 * ramp)
          : t - ramp / 2
    const u = d / (1 - ramp)
    const { x, z } = curve.getPointAt(u)
    const heading = curve.getTangentAt(u)
    return {
      x,
      z,
      yaw: Math.atan2(heading.x, heading.z),
      step: Math.sin(Math.PI * strides * u),
    }
  }
  const end = sample(1)
  return (progress: number) => (progress >= 1 ? end : sample(progress))
}
const toCarl = route([
  [wall.x, wall.z],
  [6.7, -16.8],
  [8.6, -15.3],
  [9.2, -11.5],
  [10.4, barSpot.z],
  [barSpot.x, barSpot.z],
])
const toBooth = route([
  [barSpot.x, barSpot.z],
  [9.2, -9.6],
  [5, -9.22],
  [0, -9.34],
  [-4.8, -10.04],
  [-6.13, -10.95],
  [edge.x, edge.z],
])

export function tracyPath(t: number, meet: number) {
  const phase = (start: number, d: number) => smooth((t - start) / d)
  const park = phase(1.15, 1.48)
  const leave = meet + 4.9
  const arrive = leave + 6.45
  const place = phase(arrive, 0.62)
  const release = phase(arrive + 0.84, 0.42)
  const sit = phase(arrive + 1.48, 0.72)
  const slide = phase(arrive + 2.2, 0.88)
  const pickup = phase(meet + 3.85, 0.65)
  const grip = phase(meet + 3.18, 0.5) - release
  let x = wall.x * park,
    z = doorway.z + (wall.z - doorway.z) * park
  let yaw = 2.07 * phase(0.68, 0.62) + 1.02 * phase(2.28, 0.58)
  let step = Math.sin(Math.PI * park * 4)
  if (t > 3.34 && t < leave) {
    const path = toCarl((t - 3.85) / 6.55)
    x = path.x
    z = path.z
    step = path.step
    yaw = turn(yaw, path.yaw, phase(3.34, 0.65))
  } else if (t >= leave) {
    const path = toBooth((t - leave) / 6.45)
    x = path.x + (seat.x - edge.x) * sit
    z = path.z - 0.97 * sit + (seat.z - edge.z + 0.97) * slide
    step = path.step
    yaw = turn(path.yaw, -2.92, phase(arrive - 0.58, 0.58))
    yaw = turn(yaw, -1.49, phase(arrive + 1.26, 0.78))
  }
  if (t > meet + 4.12 && t < leave + 0.2)
    yaw = turn(Math.PI / 2, -1.47, phase(meet + 4.12, 0.88))
  return {
    x,
    z,
    yaw,
    step,
    park,
    place,
    grip,
    pickup,
    sit,
    slide,
    arrive,
    leave,
  }
}
