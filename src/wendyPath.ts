import { barEnd, booths, service, tables } from './roomPlan.ts'
import { smooth, turn } from './barTrip.ts'
import { route } from './tracyPath.ts'

const [x, z] = booths[3]
const dock = { x: barEnd.x - 2, z: barEnd.z + 2.15 }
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
  const visit = t < 22 ? 0 : t < 47 ? 1 : 2
  const out = [1, 24, 50][visit]
  const back = [13, 35, 60][visit]
  const returning = t >= back - 0.6
  const progress = returning ? 1 - (t - back) / 8 : (t - out) / 8
  const clearing = seconds >= 34.4 && seconds < 46.8
  const pose = clearing
    ? t < 41.6
      ? approach((t - 35) / 4.5)
      : leave((t - 42.2) / 4)
    : walk(progress)
  const heading = pose.yaw + (returning ? Math.PI : 0)
  const yaw = clearing
    ? t < 41.6
      ? turn(turn(0, pose.yaw, ease(34.4, 0.6)), faceTable, ease(39.5, 0.6))
      : turn(
          turn(faceTable, pose.yaw, ease(41.6, 0.6)),
          Math.PI,
          ease(46.2, 0.6),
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
  const carry = ease(22, 0.85) - ease(68.7, 0.85)
  const served = ease(32.7, 0.85) - ease(58.63, 0.75)
  const hand = carry - served
  const cleared = seconds >= 47 ? 1 : ease(40.5, 0.65)
  const putDown = seconds >= 47.6 ? 1 : ease(46.85, 0.75)
  const holding = cleared - putDown
  const clearingReach = seconds >= 48 ? 0 : ease(40.1, 0.4) - ease(47.6, 0.4)
  return {
    ...pose,
    yaw,
    writing,
    carry,
    served,
    empty: {
      x:
        (tx - 0.76) * (1 - cleared) +
        (pose.x + 0.85 * Math.sin(yaw)) * holding +
        (dock.x + 0.85) * putDown,
      z:
        (tz + 0.65) * (1 - cleared) +
        (pose.z + 0.85 * Math.cos(yaw)) * holding +
        (dock.z - 1.35) * putDown,
      y:
        1.6 * (1 - cleared) +
        1.79 * holding +
        service.top * putDown +
        0.38 * Math.sin(Math.PI * holding),
    },
    clearingReach,
    reach:
      clearingReach +
      ease(21.6, 0.4) -
      ease(33.55, 0.6) +
      ease(58.1, 0.5) -
      ease(69.55, 0.6),
    nod: ease(10, 0.45) - ease(11, 0.6) + ease(33, 0.4) - ease(34, 0.4),
    level: ease(19, 2) - ease(37, 19),
    tray: {
      x:
        dock.x * (1 - carry) +
        (pose.x + 0.85 * Math.sin(yaw)) * hand +
        stop.x * served,
      y:
        service.top * (1 - carry) +
        1.79 * hand +
        1.95 * served +
        0.45 * Math.sin(Math.PI * hand),
      z:
        (dock.z - 1.35) * (1 - carry) +
        (pose.z + 0.85 * Math.cos(yaw)) * hand +
        (stop.z + 1.5) * served,
    },
  }
}
