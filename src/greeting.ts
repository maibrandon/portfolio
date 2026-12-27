import { Group, Quaternion, Vector3 } from 'three'

const vertical = new Vector3(0, 1, 0)
const forward = new Vector3(0, 0, 1)

// Apply offsets to dedicated pivots, leaving the underlying walk, wave or
// cup pose intact. The leash hand stays connected to the dog's route.
export function greetingPose(
  torso: Group,
  head: Group,
  hand: Group,
  leash: boolean,
) {
  const facing = new Quaternion(),
    target = new Quaternion(),
    direction = new Vector3()
  return (view: Quaternion, amount: number, angle: number) => {
    torso.parent!.getWorldQuaternion(facing).invert().multiply(view)
    direction.copy(forward).applyQuaternion(facing)
    const yaw = Math.atan2(direction.x, direction.z)
    torso.quaternion.setFromAxisAngle(vertical, leash ? 0 : yaw * amount)
    // Remove the torso turn before applying the remaining head tilt.
    target.copy(torso.quaternion).invert().multiply(facing)
    head.parent!.getWorldQuaternion(facing).invert().multiply(view)
    head.quaternion.identity().slerp(facing, amount)
    // Swing the free mitten across the viewer's plane, even in side views.
    target.multiply(facing.setFromAxisAngle(forward, leash ? -angle : angle))
    target.premultiply(facing.copy(hand.parent!.quaternion).invert())
    hand.quaternion.identity().slerp(target, amount)
  }
}
