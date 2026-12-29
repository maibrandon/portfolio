import { Vector3, type Group } from 'three'
import { smooth, doorway } from './barTrip'
import { musicSeat, tables, room } from './roomPlan'

export function tracyMusic(root: Group) {
  const part = (name: string) => root.getObjectByName(name)!
  const tracy = part('tracy'),
    head = part('tracy-head'),
    canopy = part('canopy'),
    umbrella = part('umbrella'),
    uke = part('ukulele')
  const fret = part('tracy-fret'),
    strum = part('tracy-strum'),
    lap = part('tracy-lap'),
    shins = part('tracy-shins')
  const legs = ['leftLeg', 'rightLeg'].map((n) => tracy.getObjectByName(n)!)
  const [tx, tz] = tables[4]
  const azimuth = (musicSeat.index * 2 * Math.PI) / 3
  const sx = tx + Math.sin(azimuth) * musicSeat.radius,
    sz = tz + Math.cos(azimuth) * musicSeat.radius
  const angle = musicSeat.yaw
  const size = tracy.scale.x
  const down = new Vector3(0, -1, 0),
    target = new Vector3(),
    wrist = new Vector3(),
    joint = new Vector3(),
    axis = new Vector3()
  const elbows = [strum, fret].map((a) => a.getObjectByName('elbow')!)
  // Solve shoulder and elbow together. Neck and string contacts are
  // instrument-local so the fingers follow the tilt during pickup.
  function hold(
    which: typeof fret,
    x: number,
    y: number,
    z: number,
    weight: number,
  ) {
    if (!weight) return
    const side = which === fret ? 1 : -1
    const elbow = elbows[side > 0 ? 1 : 0]
    wrist
      .set(x, y, z)
      .multiplyScalar(uke.scale.x)
      .applyQuaternion(uke.quaternion)
      .add(uke.position)
      .sub(tracy.position)
      .applyAxisAngle(up, -angle)
      .divideScalar(size)
      .sub(which.position)
    axis.copy(wrist).normalize()
    const length = Math.min(0.491, wrist.length())
    const along = (length * length + 0.25 ** 2 - 0.241 ** 2) / (2 * length)
    joint.set(side * 0.56, -1, 0)
    joint
      .addScaledVector(axis, -joint.dot(axis))
      .normalize()
      .multiplyScalar(Math.sqrt(Math.max(0, 0.25 ** 2 - along ** 2)))
      .addScaledVector(axis, along)
    target
      .copy(down)
      .applyQuaternion(which.quaternion)
      .multiplyScalar(0.25)
      .lerp(joint, weight)
    which.quaternion.setFromUnitVectors(down, target.normalize())
    target.copy(wrist).sub(joint).normalize()
    target.applyQuaternion(inverse.copy(which.quaternion).invert())
    elbow.quaternion
      .setFromUnitVectors(down, target.normalize())
      .slerp(identity, 1 - weight)
  }
  const inverse = fret.quaternion.clone(),
    identity = inverse.clone().identity()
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

    const lift = smooth((t - 8.84) / 1.5)
    // The lower bout rests on the floor and the neck touches the seat edge.
    const sway = 0.009 * Math.sin(t * 1.28) * lift
    uke.position.set(0.75, 0.426, 0.18).applyAxisAngle(up, angle)
    uke.position.x += sx
    uke.position.z += sz
    target
      .set(-0.105, 0.845 + sway, 0.308)
      .multiplyScalar(size)
      .applyAxisAngle(up, angle)
      .add(tracy.position)
    uke.position.lerp(target, lift)
    uke.position.y += 0.13 * Math.sin(lift * Math.PI)
    uke.scale.setScalar(size * 0.72)
    uke.rotation.set(-0.045, angle, 1.84 - 1.22 * lift + sway, 'YXZ')
  }
  const up = new Vector3(0, 1, 0)
  return {
    held(inDoorway = 0) {
      for (const elbow of elbows) elbow.quaternion.identity()
      lap.visible = false
      shins.position.z = 0
      fret.rotation.set(-1.34 + 0.19 * inDoorway, -0.2, 0, 'YXZ')
      strum.rotation.set(-0.34, 0, -0.14)
      props(0, 0.39 * inDoorway)
    },
    play(t: number) {
      const phase = (start: number, d: number) => smooth((t - start) / d)
      const wall = phase(1.15, 1.48),
        along = phase(3.58, 1.88),
        around = phase(5.46, 1.44),
        approach = phase(6.9, 0.84),
        sit = phase(7.82, 0.76)
      const step = Math.sin(
        Math.PI * (wall * 4 + along * 6 + around * 4 + approach * 2),
      )
      const frontX = sx + Math.sin(angle),
        frontZ = sz + Math.cos(angle)
      tracy.position.set(
        3.17 * wall +
          4.55 * along +
          (frontX - 7.72) * approach +
          (sx - frontX) * sit,
        0.064 + 0.045 * step * step + 0.52 * sit,
        doorway.z -
          1.72 * wall +
          0.64 * along +
          (frontZ + 16.68) * around +
          (sz - frontZ) * sit,
      )
      tracy.rotation.y =
        2.07 * phase(0.68, 0.62) +
        1.02 * phase(2.28, 0.58) -
        1.66 * phase(3.42, 0.6) -
        1.43 * phase(5.14, 0.68) -
        1.57 * phase(6.65, 0.54) +
        (1.57 + angle) * phase(7.48, 0.49)
      legs[0].rotation.x = 0.43 * step
      legs[1].rotation.x = -0.43 * step
      shins.position.z = 0.56 * sit
      lap.visible = sit > 0
      lap.scale.z = Math.max(0.001, sit)
      const release = phase(3.23, 0.46),
        lift = phase(8.84, 1.5),
        playing = phase(10.5, 0.9)
      head.rotation.x =
        0.18 * phase(0, 0.48) -
        0.15 * wall +
        0.19 * phase(8, 0.78) +
        0.02 * playing * Math.sin(1.28 * t)
      head.rotation.y =
        0.44 * phase(7.96, 0.65) -
        0.31 * lift +
        0.045 * playing * Math.sin(t * 0.83)
      arm(
        fret,
        0.21 + 0.1 * release,
        1.013 - 0.39 * release,
        0.468 - 0.33 * release,
      )
      const close = phase(0.05, 0.46) - phase(0.76, 0.58)
      arm(
        strum,
        -0.38 + 0.49 * close,
        0.66 + 0.46 * close,
        0.165 + 0.31 * close,
      )
      props(t)
      for (const elbow of elbows) elbow.quaternion.identity()
      const stroke = playing * Math.sin((t - 10.5) * 1.65)
      hold(
        fret,
        0.98 - 0.37 * lift + 0.025 * playing * Math.sin(0.64 * t),
        -0.045,
        0.066,
        phase(8.3, 0.64),
      )
      hold(
        strum,
        0.015 + 0.04 * stroke,
        0.079 * stroke,
        0.165 + 0.012 * stroke * stroke,
        phase(9.64, 0.75),
      )
    },
  }
}
