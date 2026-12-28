import type { Group } from 'three'
import { room } from './roomPlan'
import { smooth, turn } from './barTrip'

// The mat leads to the gap between the two rows of café tables.
const path = [
  [0, room.back - 1.1],
  [0, room.back + 3.5],
  [0, -10.05],
  [0.94, -9.24],
  [8.65, -9.24],
  [9.82, -8.1],
  [9.82, -4.12],
]
export function arrival(root: Group) {
  const tracy = root.getObjectByName('tracy')!
  const head = tracy.getObjectByName('tracy-head')!
  const left = tracy.getObjectByName('leftLeg')!
  const right = tracy.getObjectByName('rightLeg')!
  const doors = ['door-left', 'door-right'].map((id) =>
    root.getObjectByName(id)!,
  )
  function place(time: number, still = false) {
    const swing = still
      ? 0
      : smooth((time - 1.2) / 1.12) - smooth((time - 4.47) / 1.04)
    doors[0].rotation.y = -1.48 * swing
    doors[1].rotation.y = 1.48 * swing
    let distance = Math.max(0, time - 2.28) * 2.12
    let x = 0,
      z = path[0][1],
      angle = 0
    for (let i = 1; i < path.length; i++) {
      const [a, b] = path[i - 1]
      const dx = path[i][0] - a,
        dz = path[i][1] - b
      const length = Math.hypot(dx, dz)
      x = a + dx * Math.min(distance / length, 1)
      z = b + dz * Math.min(distance / length, 1)
      angle = Math.atan2(dx, dz)
      if (distance <= length) {
        const next = path[i + 1]
        if (next)
          angle = turn(
            angle,
            Math.atan2(next[0] - path[i][0], next[1] - path[i][1]),
            smooth((distance - length + 0.76) / 0.76),
          )
        break
      }
      distance -= length
    }
    const step = still
      ? 0
      : Math.sin(Math.max(0, time - 2.28) * 9) * (1 - smooth((z + 4.92) / 0.8))
    left.rotation.x = 0.42 * step
    right.rotation.x = -left.rotation.x
    tracy.position.set(x, 0.064 + 0.04 * Math.abs(step), z)
    tracy.rotation.y = angle
    head.rotation.y = 0
    head.rotation.x = 0
  }
  return {
    place,
    glance(strength: number, down: number) {
      tracy.rotation.y = -0.82 * strength
      head.rotation.y = -0.94 * strength + 0.28 * down
      head.rotation.x = 0.21 * down
    },
  }
}
