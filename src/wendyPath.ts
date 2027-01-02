import { barEnd, booths, service, tables } from './roomPlan.ts'
import { smooth, turn } from './barTrip.ts'
import { route } from './tracyPath.ts'

const [x, z] = booths[3]
const dock = { x: barEnd.x - 2, z: barEnd.z + 1.73 }
export const station = { x: dock.x + 0.84, z: barEnd.z, top: service.top }
const stop = { x, z: z - 3.16 }
const aisle = [
  [dock.x, dock.z],
  [11.6, 0],
  [9.2, -1.6],
  [6, -2.65],
  [0, -2.7],
  [-6, -2.7],
  [stop.x, stop.z],
]
const walk = route(aisle)
// Clear a single abandoned glass on the first return from the booth.
const [tx, tz] = tables[3]
const vacant = [tx - 1.55, tz + 1.32]
const approach = route([aisle[6], aisle[5], [-0.5, -2.8], vacant])
const leave = route([
  vacant,
  [3, -3],
  [6, -2.65],
  ...aisle.slice(0, 3).reverse(),
])
const faceTable = Math.atan2(tx - vacant[0], tz - vacant[1])

// Each trip crosses the shared aisle between guest departures.
export const servicePeriod = 84
export function servicePose(seconds: number) {
  const t = seconds % servicePeriod
  const ease = (start: number, duration: number) =>
    smooth((t - start) / duration)
  const visit = t < 34 ? 0 : t < 59 ? 1 : 2
  const out = [1, 35, 60][visit]
  const back = [13, 46, 70][visit]
  const returning = t >= back - 0.6
  const progress = returning ? 1 - (t - back) / 8 : (t - out) / 8
  const clearing = seconds >= 45.4 && seconds < 57.8
  const pose = clearing
    ? t < 52.6
      ? approach((t - 46) / 4.5)
      : leave((t - 53.2) / 4)
    : walk(progress)
  const heading = pose.yaw + (returning ? Math.PI : 0)
  const yaw = clearing
    ? t < 52.6
      ? turn(turn(0, pose.yaw, ease(45.4, 0.6)), faceTable, ease(50.5, 0.6))
      : turn(
          turn(faceTable, pose.yaw, ease(52.6, 0.6)),
          Math.PI,
          ease(57.2, 0.6),
        )
    : returning
      ? turn(
          turn(0, heading, ease(back - 0.6, 0.6)),
          Math.PI,
          ease(back + 8, 0.6),
        )
      : turn(
          turn(Math.PI, heading, ease(out - 0.6, 0.6)),
          0,
          ease(out + 8, 0.6),
        )
  const writing = ease(9.6, 0.45) - ease(11.9, 0.45)
  const carry = ease(34, 0.85) - ease(78.7, 0.85)
  const served = ease(43.7, 0.85) - ease(68.63, 0.75)
  const hand = carry - served
  const cleared = seconds >= 58 ? 1 : ease(51.5, 0.65)
  const putDown = seconds >= 58.6 ? 1 : ease(57.85, 0.75)
  const holding = cleared - putDown
  const clearingReach = seconds >= 59 ? 0 : ease(51.1, 0.4) - ease(58.6, 0.4)
  // Carl pulls the tray under the taps, serves, then slides it to Wendy.
  const underTap = ease(30.1, 0.65) - ease(33, 0.81)
  const pour = ease(31.15, 1.55)
  const sips = [0, 1].map((i) => {
    const elapsed = t - i * 1.65
    let grasp = 0,
      lift = 0,
      tilt = 0,
      drunk = 0
    for (const at of [46, 53, 61]) {
      const phase = (start: number, duration: number) =>
        smooth((elapsed - at - start) / duration)
      grasp += phase(-0.55, 0.55) - phase(3.54, 0.55)
      lift += phase(0, 0.94) - phase(2.6, 0.94)
      tilt += phase(1, 0.6) - phase(1.96, 0.5)
      drunk += phase(1.4, 0.7)
    }
    return { grasp, lift, tilt, level: pour - drunk / 3 }
  })
  return {
    ...pose,
    sips,
    pour,
    underTap,
    pull: ease(30.85, 0.3) - ease(32.7, 0.3),
    walk: ease(28.1, 2) - ease(34, 2.1),
    pass:
      ease(29.8, 0.45) -
      ease(30.75, 0.34) +
      ease(32.7, 0.38) -
      ease(33.8, 0.45),
    yaw,
    writing,
    carry,
    served,
    empty: {
      x:
        (tx - 0.76) * (1 - cleared) +
        (pose.x + 0.85 * Math.sin(yaw)) * holding +
        (dock.x - 0.85) * putDown,
      z:
        (tz + 0.65) * (1 - cleared) +
        (pose.z + 0.85 * Math.cos(yaw)) * holding +
        (station.z + 0.2) * putDown,
      y:
        1.6 * (1 - cleared) +
        1.79 * holding +
        service.top * putDown +
        0.38 * Math.sin(Math.PI * holding),
    },
    clearingReach,
    reach:
      clearingReach +
      ease(33.6, 0.4) -
      ease(44.55, 0.6) +
      ease(68.1, 0.5) -
      ease(79.55, 0.6),
    nod: ease(10, 0.45) - ease(11, 0.6) + ease(44, 0.4) - ease(45, 0.4),

    tray: {
      x:
        (dock.x + (station.x - dock.x) * underTap) * (1 - carry) +
        (pose.x + 0.85 * Math.sin(yaw)) * hand +
        stop.x * served,
      y:
        service.top * (1 - carry) +
        1.79 * hand +
        1.95 * served +
        0.45 * Math.sin(Math.PI * hand),
      z:
        (station.z + 0.28 * (1 - underTap)) * (1 - carry) +
        (pose.z + 0.85 * Math.cos(yaw)) * hand +
        (stop.z + 1.5) * served,
    },
  }
}
