import { liquid } from './ServingGlass'
import { Vector3, type Group } from 'three'
import { smooth, doorway, regularSip } from './barTrip'
import { booths, room } from './roomPlan'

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
  const sx = bx + 1.76,
    sz = bz + 0.65
  function beer(t: number) {
    const elapsed = Math.max(0, t - 14)
    const n = Math.min(8, Math.floor(elapsed / 34))
    const { lift, tilt, level } = regularSip(elapsed - n * 34, 9 - n)
    pint.visible = t > 10.4
    pint.scale.setScalar(smooth((t - 10.4) / 0.45))
    fill(level)
    pint.position.set(
      sx - 0.94 + 0.17 * lift,
      1.95 + 0.56 * lift,
      sz + 0.27 - 0.1 * lift,
    )
    pint.rotation.set(0.68 * tilt, Math.PI / 2, 0, 'YXZ')
    return { lift, tilt }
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
  function props(t: number, entryFold = 0) {
    const fold = entryFold + smooth(t / 0.95),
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
    held(inDoorway = 0) {
      beer(0)
      lap.visible = false
      shins.position.z = 0
      fret.rotation.set(-1.34 + 0.19 * inDoorway, -0.2, 0, 'YXZ')
      strum.rotation.set(-0.34, 0, -0.14)
      props(0, 0.39 * inDoorway)
    },
    settle(t: number) {
      const phase = (start: number, d: number) => smooth((t - start) / d)
      const wall = phase(1.15, 1.48),
        cross = phase(3.85, 2.8),
        round = phase(6.65, 1.15),
        approach = phase(7.8, 0.96),
        sit = phase(8.86, 0.72),
        slide = phase(9.58, 0.88)
      const step = Math.sin(
        Math.PI * (wall * 4 + cross * 8 + round * 4 + approach * 4),
      )
      tracy.position.set(
        3.17 * wall - 6.95 * cross + (sx + 3.78) * approach,
        0.064 + 0.045 * step * step + 0.62 * sit,
        doorway.z -
          1.72 * wall +
          1.22 * cross +
          4.53 * round -
          1.22 * sit +
          (sz + 12.79) * slide,
      )
      tracy.rotation.y =
        2.07 * phase(0.68, 0.62) +
        1.02 * phase(2.28, 0.58) +
        1.8 * phase(3.4, 0.74) +
        1.39 * phase(6.39, 0.58) -
        1.57 * phase(7.57, 0.52) +
        1.57 * phase(8.43, 0.63) -
        1.49 * phase(9.49, 0.93)
      legs[0].rotation.x = 0.43 * step
      legs[1].rotation.x = -0.43 * step
      shins.position.z = 0.56 * sit
      lap.visible = sit > 0
      lap.scale.z = Math.max(0.001, sit)
      const { lift, tilt } = beer(t)
      head.rotation.x =
        0.18 * phase(0, 0.48) - 0.15 * wall + 0.12 * lift - 0.18 * tilt
      head.rotation.y = 0.28 * slide - 0.28 * lift
      const release = phase(3.23, 0.46)
      arm(
        fret,
        0.21 + 0.1 * release,
        1.013 - 0.39 * release + 0.47 * slide + 0.14 * lift,
        0.468 - 0.33 * release + 0.35 * slide,
      )
      const close = phase(0.05, 0.46) - phase(0.76, 0.58)
      arm(
        strum,
        -0.38 + 0.49 * close,
        0.66 + 0.46 * close + 0.34 * slide,
        0.165 + 0.31 * close + 0.29 * slide,
      )
      props(t)
    },
  }
}
