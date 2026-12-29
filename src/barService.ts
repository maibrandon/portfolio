import type { Group } from 'three'
import { service } from './roomPlan'
import { smooth } from './barTrip'
import { liquid } from './ServingGlass'

export function barService(group: Group) {
  const part = (name: string) => group.getObjectByName(name)!
  const head = part('carl-head'),
    arm = part('carl-serve'),
    other = part('carl-rest')
  const polish = part('polish'),
    glass = part('clean-glass'),
    towel = part('towel')
  const bottle = part('bottle'),
    stream = part('stream'),
    mug = part('order')
  const fill = liquid(mug)
  return {
    mug,
    wipe(t: number) {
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
      glass.position.set(-0.025, -0.16, 0)
      glass.rotation.y = rub * 0.55
      towel.position.set(0.05, 0.035 - 0.061 * rub, 0.085)
      towel.rotation.z = 0.25 * rub
    },
    pour(t: number) {
      const lift = smooth((t + 2.6) / 0.65) - smooth((t + 0.4) / 0.65)
      const amount = smooth((t + 1.95) / 1.55)
      fill(amount)
      head.rotation.x =
        0.17 * lift + 0.24 * Math.sin(Math.PI * smooth(t / 0.82))
      arm.rotation.x =
        -0.48 -
        2.25 * lift -
        1.56 * (smooth((t - 0.3) / 0.7) - smooth((t - 1.48) / 0.75))
      arm.rotation.y = 0.55 * lift
      arm.rotation.z = 0.2 * (1 - lift)
      bottle.visible = lift > 0
      // Pivot at the palm as Carl raises the bottle. The neck ends above the rim.
      if (bottle.visible) {
        bottle.rotation.z = -2.85 + 1.4 * lift
        bottle.position.set(0, -0.544, 0)
        group.worldToLocal(arm.localToWorld(bottle.position))
        bottle.position.x += 0.56 * Math.sin(bottle.rotation.z)
        bottle.position.y -= 0.56 * Math.cos(bottle.rotation.z)
      }
      stream.visible = amount > 0 && amount < 1
      stream.position.copy(bottle.position)
      stream.scale.y = bottle.position.y - service.top - 0.04 - 0.46 * amount
    },
  }
}
