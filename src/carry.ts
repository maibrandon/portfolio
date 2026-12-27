import { Group, Vector3 } from 'three'

// Rotate around a point near the shoulders. Only this inner rig moves,
// leaving the shadow and the pickup's ground coordinates untouched.
export function carryPose(body: Group, cameraRight: Vector3) {
  const axis = new Vector3(-cameraRight.z, 0, cameraRight.x)
  body.parent!.getWorldQuaternion(body.quaternion)
  axis.applyQuaternion(body.quaternion.invert())
  body.quaternion.identity()
  const pivot = new Vector3(0, 1.6, 0)
  const left = body.getObjectByName('leftLeg')!
  const right = body.getObjectByName('rightLeg')!
  const a = left.rotation.x,
    b = right.rotation.x
  return (seconds: number, lift: number, reduced = false) => {
    const sway = reduced ? 0 : Math.sin(seconds * 8) * 0.16
    const bob = reduced ? 0 : Math.sin(seconds * 6) * 0.075
    const kick = reduced ? 0 : Math.sin(seconds * 15) * 0.51
    body.quaternion.setFromAxisAngle(axis, sway * lift)
    body.position
      .copy(pivot)
      .applyQuaternion(body.quaternion)
      .negate()
      .add(pivot)
    body.position.y += (1.22 + bob) * lift
    left.rotation.x = a + (kick - a) * lift
    right.rotation.x = b + (-kick - b) * lift
  }
}
