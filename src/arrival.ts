import type { Group } from 'three'
import { room } from './roomPlan'
import { smooth, doorway } from './barTrip'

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
    const progress = still ? 1 : smooth((time - 2.28) / 2.1)
    const z = room.back - 1.1 + (doorway.z - room.back + 1.1) * progress
    const step = Math.sin(progress * Math.PI * 6)
    left.rotation.x = 0.42 * step
    right.rotation.x = -left.rotation.x
    tracy.position.set(doorway.x, 0.064 + 0.04 * Math.abs(step), z)
    tracy.rotation.y = 0
    head.rotation.y = 0
    head.rotation.x = 0
  }
  return {
    place,
    glance(yaw: number, down: number) {
      tracy.rotation.y = yaw * 0.32
      head.rotation.y = yaw * 0.68 - 0.25 * down
      head.rotation.x = 0.21 * down
    },
  }
}
