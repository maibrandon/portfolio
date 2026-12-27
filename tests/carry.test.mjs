import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { carryPose } from '../src/carry.ts'

function resident() {
  const ground = new Group(),
    body = new Group(),
    left = new Group(),
    right = new Group()
  ground.position.set(2, 0.06, 6)
  ground.rotation.y = Math.PI / 2
  ground.add(body)
  left.name = 'leftLeg'
  right.name = 'rightLeg'
  left.rotation.x = 0.24
  right.rotation.x = -0.24
  body.add(left, right)
  return {
    ground,
    body,
    left,
    right,
    pose: carryPose(body, new Vector3(1, 0, 0)),
  }
}

test('pickup sways from the shoulders and kicks without moving the drop point', () => {
  const { ground, body, left, right, pose } = resident()
  const home = ground.position.clone()
  for (const t of [0.14, 0.58]) {
    pose(t, 1)
    assert.ok(body.position.y > 1)
    const feet = body.getWorldPosition(new Vector3())
    assert.ok((feet.x - home.x) * Math.sin(8 * t) > 0)
    assert.ok(Math.abs(left.rotation.x) > 0.2)
    assert.equal(left.rotation.x, -right.rotation.x)
    assert.ok(ground.position.equals(home))
  }
  pose(0, 0)
  assert.equal(body.position.length(), 0)
  assert.equal(body.quaternion.w, 1)
  assert.equal(left.rotation.x, 0.24)
  assert.equal(right.rotation.x, -0.24)
})

test('reduced motion keeps the lifted pose still', () => {
  const { body, left, pose } = resident()
  pose(0.2, 1, true)
  const start = body.position.clone()
  pose(0.77, 1, true)
  assert.ok(start.y > 1 && body.position.equals(start))
  assert.equal(body.quaternion.w, 1)
  assert.equal(left.rotation.x, 0)
})
