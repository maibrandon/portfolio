import { Vector3, type Group } from 'three'
import { smooth } from './barTrip'
import { musicSeat, tables, chairRadius } from './roomPlan'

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
  const [tx, tz] = tables[4],
    sz = tz + musicSeat.radius
  const size = tracy.scale.x
  const down = new Vector3(0, -1, 0),
    target = new Vector3()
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
      park = smooth((t - 2.28) / 0.68)
    canopy.scale.set(1 - 0.89 * fold, 1 + 0.84 * fold, 1 - 0.89 * fold)
    // Slide the shaft through her grip as the tip swings down.
    hand()
    const grip = 0.88 * tip * (1 - park)
    target.y += grip
    target.z -= 0.12 * grip
    umbrella.scale.y = size - 0.35 * grip
    umbrella.position.copy(target)
    target.set(
      tx - (chairRadius * Math.sqrt(3)) / 2 - 0.52,
      2.93,
      tz - chairRadius / 2,
    )
    umbrella.position.lerp(target, park)
    umbrella.rotation.set(
      2.98 * tip + 0.16 * park,
      tracy.rotation.y * (1 - park),
      0.025 + 0.14 * park,
      'YXZ',
    )
    const lift = smooth((t - 6.45) / 0.96)
    const angle = musicSeat.yaw
    const sway = 0.016 * Math.sin(t * 4) * lift
    target.set(-0.105, 0.81 + sway, 0.36).multiplyScalar(size)
    target.applyAxisAngle(up, angle).add(tracy.position)
    uke.position.set(tx + 1, 0.61, sz + 0.24).lerp(target, lift)
    uke.scale.setScalar(size)
    uke.rotation.set(-0.12, angle, 1.42 - 0.99 * lift + sway, 'YXZ')
  }
  const up = new Vector3(0, 1, 0)
  return {
    held(inDoorway = 0) {
      lap.visible = false
      shins.position.z = 0
      fret.rotation.set(-1.34 + 0.19 * inDoorway, -0.2, 0, 'YXZ')
      strum.rotation.set(-0.34, 0, -0.14)
      props(0, 0.39 * inDoorway)
    },
    play(t: number) {
      const phase = (start: number, d: number) => smooth((t - start) / d)
      const first = phase(0.96, 1.34),
        second = phase(3.1, 1.34),
        third = phase(4.44, 1.12),
        sit = phase(5.7, 0.72)
      const step = Math.sin(Math.PI * (first * 4 + second * 6 + third * 4))
      tracy.position.set(
        1.28 * first + 0.12 * second + (tx - 1.4 + 0.26) * third - 0.26 * sit,
        0.064 + 0.045 * step * step + 0.52 * sit,
        -15.6 +
          2.25 * first +
          (sz + 1.13 + 13.35) * second -
          0.21 * third -
          0.92 * sit,
      )
      tracy.rotation.y =
        0.52 * phase(0.55, 0.6) +
        0.73 * phase(1.92, 0.45) -
        1.21 * phase(3, 0.46) +
        1.6 * phase(4.25, 0.4) +
        (musicSeat.yaw - 1.64) * phase(5.36, 0.43)
      legs[0].rotation.x = 0.43 * step
      legs[1].rotation.x = -0.43 * step
      shins.position.z = 0.56 * sit
      lap.visible = sit > 0
      lap.scale.z = Math.max(0.001, sit)
      const lift = phase(6.45, 0.96),
        playing = phase(7.45, 0.45)
      const beat = Math.sin(10 * t + 0.25 * Math.sin(3 * t)) * playing
      head.rotation.x =
        0.18 * phase(0, 0.48) -
        0.15 * first +
        0.19 * phase(6, 0.6) +
        0.045 * beat
      head.rotation.y =
        0.3 * phase(6, 0.48) - 0.18 * lift + 0.08 * playing * Math.sin(t * 2)
      const release = phase(2.94, 0.38),
        pickup = phase(6, 0.45) - lift
      arm(
        fret,
        0.21 + 0.1 * release + 0.27 * pickup,
        1.013 - 0.39 * release + 0.38 * lift,
        0.468 - 0.33 * release + 0.32 * lift,
      )
      const close = phase(0.05, 0.46) - phase(0.76, 0.58)
      arm(
        strum,
        -0.38 + 0.49 * close + 0.29 * lift,
        0.66 + 0.46 * close + (0.16 + 0.09 * beat) * lift,
        0.165 + 0.31 * close + 0.39 * lift,
      )
      props(t)
    },
  }
}
