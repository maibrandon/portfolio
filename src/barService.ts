import { tap } from './tap'
import type { Group } from 'three'
import { smooth } from './barTrip'
import { liquid } from './ServingGlass'
import { service } from './roomPlan'

export function counterPosition(t: number) {
  const clear = smooth((t + 0.35) / 0.85)
  const push = smooth((t - 0.5) / 1.08)
  return {
    x: tap.x + (service.x + 0.87 - tap.x) * push,
    y: tap.tray + (service.top - tap.tray) * push,
    z: tap.z + 0.68 * clear,
  }
}

export function barService(group: Group, glassName = 'order') {
  const part = (name: string) => group.getObjectByName(name)!
  const head = part('carl-head'),
    arm = part('carl-serve'),
    other = part('carl-rest')
  const polish = part('polish'),
    lever = part('tap-lever'),
    towel = part('towel')
  const stream = part('stream'),
    mug = part(glassName)
  const fill = liquid(mug)
  const bartender = head.parent!
  const home = bartender.position.clone()
  const shoulder = arm.position.clone()
  return {
    mug,
    wipe(t: number, reserved = 0) {
      const up = smooth(t / 0.8) - smooth((t - 4.2) / 0.8)
      const rub = Math.sin(t * 6) * up
      head.rotation.x = up * 0.22
      arm.rotation.set(
        -0.48 - 1.42 * up + 0.13 * rub,
        -0.4 * up,
        0.2 - 0.2 * up,
        'YXZ',
      )
      other.rotation.set(-0.48 - 1.38 * up, 0.32 * up, -0.2 + 0.2 * up, 'YXZ')
      polish.visible = up > 0
      polish.position.set(0, 1.29 - (1 - up) * 0.75, 0.51)
      // Set the same mug on the drain, then slide it under the end tap.
      const rack = smooth((t - 3.28) / 0.86)
      const slide = smooth((t - 4.14) / 0.72)
      fill(0)
      mug.visible = true
      mug.position.set(-0.025, -0.16, 0)
      group.worldToLocal(polish.localToWorld(mug.position))
      mug.position.x += (tap.x - mug.position.x) * rack
      mug.position.y +=
        (tap.tray - mug.position.y) * rack + 0.09 * Math.sin(Math.PI * rack)
      mug.position.z +=
        (tap.z + 0.46 - mug.position.z) * rack - (0.46 + reserved) * slide
      mug.rotation.y = Math.PI / 2 + rub * 0.55 * (1 - rack)
      other.rotation.y = 0.32 * up - 0.73 * rack * (1 - slide)
      towel.position.set(0.05, 0.035 - 0.061 * rub, 0.085)
      towel.rotation.z = 0.25 * rub
    },
    pour(t: number) {
      polish.visible = false
      other.rotation.set(-0.48, 0, -0.2, 'YXZ')
      const lift = smooth((t + 2.6) / 0.65) - smooth((t + 0.4) / 0.65)
      const amount = smooth((t + 1.95) / 1.55)
      fill(amount)
      head.rotation.x =
        0.17 * lift + 0.24 * Math.sin(Math.PI * smooth(t / 0.82))
      // Step toward the tap and raise the serving shoulder with the pull.
      bartender.position.set(home.x - 0.25 * lift, home.y, home.z - 0.56 * lift)
      arm.position.set(
        shoulder.x,
        shoulder.y + 0.117 * lift,
        shoulder.z + 0.12 * lift,
      )
      arm.rotation.x =
        -0.48 -
        1.97 * lift -
        1.56 * (smooth((t - 0.3) / 0.7) - smooth((t - 1.48) / 0.75))
      arm.rotation.y = -0.04 * lift
      arm.rotation.z = 0.2 * (1 - lift)
      lever.rotation.x = 0.18 + 1.22 * lift
      stream.visible = amount > 0 && amount < 1
      stream.position.set(tap.x, tap.nozzle, tap.z)
      stream.scale.y = tap.nozzle - tap.tray - 0.042 - 0.46 * amount
    },
  }
}
