import { liquid } from './ServingGlass'
import { Vector3, type Group } from 'three'
import { smooth, doorway, regularSip } from './barTrip'
import { barService, counterPosition } from './barService'
import { booths, room, service } from './roomPlan'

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
  const [bx, bz] = booths[1]
  const fill = liquid(pint)
  const carl = barService(root, 'tracy-pint')
  const sx = bx + 1.76,
    sz = bz + 0.65
  function beer(t: number) {
    const elapsed = Math.max(0, t - 29)
    const n = Math.min(9, Math.floor(elapsed / 34))
    const sip = regularSip(elapsed - n * 34, 10 - n)
    if (t < 5.2) {
      pint.visible = false
      return sip
    }
    pint.visible = true
    if (t < 10.2) {
      carl.wipe(t - 5.2)
      return sip
    }
    const order = t - 12.8
    if (order < 3.4) carl.pour(order)
    const counter = counterPosition(order)
    pint.position.set(counter.x, counter.y, counter.z)
    pint.rotation.set(0, Math.PI / 2, 0, 'YXZ')
    return sip
  }
  function carry(t: number, lift: number, tilt: number, level: number) {
    const grip = smooth((t - 14.62) / 0.66)
    if (!grip) return
    fill(level)
    const place = smooth((t - 25.6) / 0.68)
    hand()
    const yaw = tracy.rotation.y
    // Keep the handle against the palm through the turn and the walk.
    target.x -= 0.24 * Math.cos(yaw)
    target.z += 0.24 * Math.sin(yaw)
    target.y -= 0.26
    target.y = Math.max(
      target.y,
      service.top +
        0.09 * (1 - smooth((t - 15.6) / 0.6)) -
        0.95 * smooth((t - 15.6) / 0.6),
    )
    pint.position.lerp(target, grip)
    target.set(
      sx - 0.94 + 0.17 * lift,
      1.95 + 0.56 * lift,
      sz + 0.27 - 0.1 * lift,
    )
    pint.position.lerp(target, place)
    pint.rotation.set(
      0.68 * tilt,
      Math.PI / 2 + (yaw - Math.PI / 2) * grip * (1 - place),
      0,
      'YXZ',
    )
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
      beer(0)
      lap.visible = false
      shins.position.z = 0
      fret.rotation.set(-1.34, -0.2, 0, 'YXZ')
      strum.rotation.set(-0.34, 0, -0.14)
      props(0)
    },
    settle(t: number) {
      const phase = (start: number, d: number) => smooth((t - start) / d)
      // Round the back of the window table, then take the clear aisle
      // between the two rows of tables to the booth.
      const wall = phase(1.15, 1.48),
        east = phase(3.85, 2.35),
        south = phase(6.2, 2.95),
        order = phase(9.15, 1.38)
      const away = phase(15.65, 1.56),
        west = phase(17.21, 3.95),
        round = phase(21.16, 1.12),
        approach = phase(22.28, 0.96),
        sit = phase(23.34, 0.72),
        slide = phase(24.06, 0.88)
      const step = Math.sin(
        Math.PI *
          (wall * 4 +
            east * 6 +
            south * 10 +
            order * 4 +
            away * 4 +
            west * 14 +
            round * 4 +
            approach * 4),
      )
      tracy.position.set(
        3.17 * wall +
          (9 - 3.17) * east +
          (service.x - 9) * order +
          (8.4 - service.x) * away +
          (-3.78 - 8.4) * west +
          (sx + 3.78) * approach,
        0.064 + 0.045 * step * step + 0.62 * sit,
        doorway.z -
          1.72 * wall +
          0.75 * east +
          (service.z + 16.57) * south +
          (-9.18 - service.z) * away -
          2.39 * round -
          1.22 * sit +
          (sz + 12.79) * slide,
      )
      tracy.rotation.y =
        2.07 * phase(0.68, 0.62) +
        1.02 * phase(2.28, 0.58) -
        1.65 * phase(3.4, 0.74) -
        1.44 * phase(5.88, 0.64) +
        (Math.PI / 2) * phase(8.83, 0.64) -
        Math.PI * phase(15.23, 0.82) -
        (Math.PI / 2) * phase(20.88, 0.56) +
        (Math.PI / 2) * phase(22, 0.56) +
        (Math.PI / 2) * phase(22.91, 0.63) -
        1.49 * phase(23.97, 0.93)
      legs[0].rotation.x = 0.43 * step
      legs[1].rotation.x = -0.43 * step
      shins.position.z = 0.56 * sit
      lap.visible = sit > 0
      lap.scale.z = Math.max(0.001, sit)
      const { lift, tilt, level } = beer(t)
      const reach = phase(14, 0.67) - phase(15.36, 0.72),
        hold = phase(14, 0.67) - slide
      head.rotation.x =
        0.18 * phase(0, 0.48) - 0.15 * wall + 0.12 * lift - 0.18 * tilt
      head.rotation.y = 0.28 * slide - 0.28 * lift
      const release = phase(3.23, 0.46)
      arm(
        fret,
        0.21 + 0.1 * release,
        1.013 -
          0.39 * release +
          0.47 * slide +
          0.14 * lift +
          0.47 * hold +
          0.68 * reach,
        0.468 - 0.33 * release + 0.35 * slide + 0.35 * hold,
      )
      const close = phase(0.05, 0.46) - phase(0.76, 0.58)
      arm(
        strum,
        -0.38 + 0.49 * close,
        0.66 + 0.46 * close + 0.34 * slide,
        0.165 + 0.31 * close + 0.29 * slide,
      )
      props(t)
      carry(t, lift, tilt, level)
    },
  }
}
