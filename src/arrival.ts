import { tracyVisit } from './tracyVisit'
import type { Group } from 'three'
import { room } from './roomPlan'
import { smooth, doorway } from './barTrip'

export function arrival(root: Group) {
  const visit = tracyVisit(root)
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
    const progress = still ? 1 : smooth((time - 2.28) / 1.8)
    // The vestibule is shallower than the open canopy's diameter.
    const startZ = room.back - 1.24
    const z = startZ + (doorway.z - startZ) * progress
    const step = Math.sin(progress * Math.PI * 6)
    left.rotation.x = 0.42 * step
    right.rotation.x = -left.rotation.x
    tracy.position.set(doorway.x, 0.064 + 0.04 * step * step, z)
    tracy.rotation.y = 0
    // Scan the room, then settle before Ted catches her eye.
    const look = still
      ? 0
      : -0.55 * smooth((time - 2.45) / 1.02) +
        1.18 * smooth((time - 3.58) / 1.14) -
        0.63 * smooth((time - 4.76) / 0.84)
    head.rotation.y = look
    head.rotation.x = -0.1 * Math.abs(look)
    visit.held(1 - smooth((progress - 0.62) / 0.38))
  }
  return {
    place,
    settle: visit.settle,
    glance(yaw: number, down: number) {
      tracy.rotation.y = yaw * 0.32
      head.rotation.y = yaw * 0.68 - 0.25 * down
      head.rotation.x = 0.21 * down
      visit.held()
    },
  }
}
