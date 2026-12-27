import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Quaternion, Euler, Vector3 } from 'three'
import { greetingPose } from '../src/greeting.ts'

for (const leash of [false, true]) {
  test(
    leash
      ? 'dog walker waves without turning the leash'
      : 'neighbour faces the viewer from either side and resumes their pose',
    () => {
      const route = new Group(),
        torso = new Group(),
        head = new Group(),
        shoulder = new Group(),
        hand = new Group()
      route.add(torso)
      const restingTurn = new Group()
      restingTurn.rotation.y = leash ? 0 : 0.52
      torso.add(restingTurn, shoulder)
      restingTurn.add(head)
      shoulder.add(hand)
      shoulder.rotation.set(-1.23, -0.43, 0, 'YXZ')
      const original = shoulder.quaternion.clone()
      const pose = greetingPose(torso, head, hand, leash)
      for (const yaw of [-2.9, 0, 1.4]) {
        route.rotation.y = yaw
        const view = new Quaternion().setFromEuler(
          new Euler(-0.54, 0.27, 0, 'YXZ'),
        )
        pose(view, 1, 2.35)
        assert.ok(
          head.getWorldQuaternion(new Quaternion()).angleTo(view) < 1e-6,
        )
        if (leash) assert.equal(torso.rotation.y, 0)
        const up = new Vector3(0, -1, 0)
          .applyQuaternion(hand.getWorldQuaternion(new Quaternion()))
          .applyQuaternion(view.invert())
        assert.ok(up.y > 0.65 && (leash ? up.x < 0 : up.x > 0))
        pose(view, 0, 0)
        for (const pivot of [torso, head, hand])
          assert.equal(pivot.quaternion.angleTo(new Quaternion()), 0)
        assert.ok(original.equals(shoulder.quaternion))
      }
    },
  )
}
