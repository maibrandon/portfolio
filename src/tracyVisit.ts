import { liquid } from './ServingGlass'
import { Vector3, type Group } from 'three'
import { smooth, turn, regularSip, barGlance } from './barTrip'
import { barService, counterPosition } from './barService'
import { room } from './roomPlan'
import { tracyPath, tablePint, barSpot } from './tracyPath'

export function tracyVisit(root: Group) {
  const part = (name: string) => root.getObjectByName(name)!
  const tracy = part('tracy'),
    head = part('tracy-head'),
    canopy = part('canopy'),
    umbrella = part('umbrella'),
    pint = part('tracy-pint')
  const fret = part('tracy-fret'),
    strum = part('tracy-strum'),
    lap = part('tracy-lap'),
    shins = part('tracy-shins')
  const legs = ['leftLeg', 'rightLeg'].map((n) => tracy.getObjectByName(n)!)
  const size = tracy.scale.x
  const down = new Vector3(0, -1, 0),
    target = new Vector3()
  const fill = liquid(pint)
  const carl = barService(root, 'tracy-pint')
  const elbow = fret.getObjectByName('elbow')!
  const up = new Vector3(0, 1, 0)
  const palm = new Vector3()
  const shoulder = fret.position.clone()

  function beer(t: number, meet: number, path: ReturnType<typeof tracyPath>) {
    const { arrive, pickup, place, grip, slide } = path
    const elapsed = Math.max(0, t - meet - 18)
    const n = Math.min(9, Math.floor(elapsed / 34))
    const sip = regularSip(elapsed - n * 34, 10 - n)
    const { lift, tilt, level } = sip
    const order = t - meet + 0.52
    pint.visible = t >= 2.6
    if (!pint.visible) return sip
    if (order < -2.6) {
      carl.wipe(Math.min(5, t - 2.6))
      return sip
    }
    if (order < 2.3) carl.pour(order)
    else fill(level)
    // Slide along the clear customer edge, keeping the handle facing Tracy.
    const counter = counterPosition(order)
    const serve = smooth((order - 1.55) / 1.25)
    pint.position.set(
      counter.x - 0.045 * serve,
      counter.y,
      counter.z + (barSpot.z - 0.47 - counter.z) * serve,
    )
    const yaw = tracy.rotation.y
    const lower = smooth((t - meet - 4.3) / 0.78)
    const raise = smooth((t - arrive + 0.75) / 0.75)
    target
      .set(0.46, 2.35 - 0.83 * lower + 0.58 * raise, 0.9)
      .applyAxisAngle(up, yaw)
    target.x += tracy.position.x
    target.z += tracy.position.z
    target.y += tracy.position.y - 0.064
    pint.position.lerp(target, pickup)
    // Pull the mug along the tabletop by its handle as she slides in.
    const seatedGrip = smooth((slide - 0.1) / 0.55)
    target.set(
      tablePint.x + 0.17 * lift - 0.27 * tilt,
      tablePint.y + 0.56 * lift,
      tablePint.z - 0.39 * slide - 0.14 * lift,
    )
    pint.position.lerp(target, place)
    const carryYaw = turn(yaw - Math.PI / 2, Math.PI / 2, raise)
    pint.rotation.set(
      0.68 * tilt,
      turn((Math.PI / 2) * (1 - serve), carryYaw, pickup) +
        0.98 * slide * (1 - lift),
      0,
      'YXZ',
    )

    // Solve from the handle back to the shoulder. Follow the handle before
    // lifting, and keep contact until the base has settled on the table.
    const contact = grip + seatedGrip
    if (contact > 0) {
      palm
        .set(-0.32, 0.26, 0)
        .applyQuaternion(pint.quaternion)
        .add(pint.position)
        .sub(tracy.position)
        .applyAxisAngle(up, -yaw)
        .divideScalar(size)
      const reach = smooth((t - meet - 3.15) / 0.52) * (1 - lower)
      fret.position.y += 0.105 * reach
      fret.position.z += 0.095 * reach + 0.11 * seatedGrip * lift
      target
        .set(0, -0.491, 0)
        .applyQuaternion(fret.quaternion)
        .add(fret.position)
        .lerp(palm, contact)
      target.sub(fret.position)
      const bend = Math.acos(Math.min(1, target.length() / 0.491))
      fret.quaternion.setFromUnitVectors(down, target.normalize())
      fret.rotateX(bend)
      elbow.rotation.x = -2 * bend
    }
    return sip
  }
  function arm(which: typeof fret, x: number, y: number, z: number) {
    target.set(x, y, z).sub(which.position)
    which.quaternion.setFromUnitVectors(down, target.normalize())
  }
  function hand() {
    target
      .set(0, -0.491, 0)
      .applyQuaternion(fret.quaternion)
      .add(fret.position)
      .multiplyScalar(size)
      .applyQuaternion(tracy.quaternion)
      .add(tracy.position)
  }
  function props(t: number) {
    const fold = smooth(t / 0.95),
      tip = smooth((t - 0.72) / 0.95),
      park = smooth((t - 2.6) / 0.78)
    canopy.scale.set(1 - 0.89 * fold, 1 + 0.84 * fold, 1 - 0.89 * fold)
    // Slide the shaft through her grip as the tip swings down.
    hand()
    const grip = 0.88 * tip * (1 - park)
    target.y += grip
    target.z -= 0.12 * grip
    umbrella.scale.y = size - 0.35 * grip
    umbrella.position.copy(target)
    target.set(3.12, 2.91, room.back + 0.25)
    umbrella.position.lerp(target, park)
    umbrella.rotation.set(
      2.98 * tip - 0.06 * park,
      tracy.rotation.y * (1 - park),
      0.025 * (1 - park),
      'YXZ',
    )
  }
  return {
    held() {
      pint.visible = false
      elbow.rotation.x = 0
      fret.position.copy(shoulder)
      lap.visible = false
      shins.position.z = 0
      fret.rotation.set(-1.34, -0.2, 0, 'YXZ')
      strum.rotation.set(-0.34, 0, -0.14)
      props(0)
    },
    settle(t: number, meet: number) {
      const path = tracyPath(t, meet)
      const glance = barGlance(t - meet)
      const { step, park, sit, slide } = path
      const phase = (start: number, d: number) => smooth((t - start) / d)
      const face = glance.tracyYaw - (glance.look * Math.PI) / 2
      tracy.position.set(
        path.x,
        0.064 + 0.045 * step * step + 0.62 * sit,
        path.z,
      )
      tracy.rotation.y = path.yaw + 0.4 * face
      legs[0].rotation.x = 0.43 * step
      legs[1].rotation.x = -0.43 * step
      shins.position.z = 0.56 * sit
      lap.visible = sit > 0
      lap.scale.z = Math.max(0.001, sit)
      const release = phase(3.23, 0.46)
      elbow.rotation.x = 0
      fret.position.copy(shoulder)
      arm(
        fret,
        0.21 + 0.1 * release,
        1.013 - 0.39 * release + 0.47 * slide,
        0.468 - 0.33 * release + 0.35 * slide,
      )
      const close = phase(0.05, 0.46) - phase(0.76, 0.58)
      arm(
        strum,
        -0.38 + 0.49 * close - 0.1 * slide,
        0.66 + 0.46 * close + 0.34 * slide,
        0.165 + 0.31 * close + 0.29 * slide - 0.12 * step,
      )
      props(t)
      const { lift, tilt } = beer(t, meet, path)
      head.rotation.x =
        0.18 * phase(0, 0.48) -
        0.15 * park +
        0.12 * lift -
        0.18 * tilt +
        0.2 * glance.shy +
        0.15 * (path.grip - path.pickup * (1 - path.place))
      head.rotation.y = 0.6 * face + 0.22 * glance.shy + 0.28 * (slide - lift)
    },
  }
}
