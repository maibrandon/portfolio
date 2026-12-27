import test from 'node:test'
import assert from 'node:assert/strict'
import { doorAngle, visitDuration, visitPose } from '../src/visit.ts'
import { friends, neighbours, pubDoor, pubGuests } from '../src/districtPlan.ts'

test('guests cross the open threshold once each way and finish indoors', () => {
  for (const guest of pubGuests) {
    let crossings = 0
    let last = visitPose(0, guest)
    assert.equal(last.visible, false)
    for (let frame = 1; frame <= visitDuration * 60; frame++) {
      const time = frame / 60
      const next = visitPose(time, guest)
      if (last.z < 0.15 !== next.z < 0.15) {
        assert.ok(doorAngle(time) > 1.4)
        assert.equal(next.visible, true)
        crossings++
      }
      last = next
    }
    assert.equal(crossings, 2)
    assert.equal(last.visible, false)
  }
})

test('friends face each other outside while the door rests closed', () => {
  const time = visitDuration / 2
  const [right, left] = pubGuests.map((guest) => visitPose(time, guest))
  assert.ok(left.x < right.x && left.yaw > 0 && right.yaw < 0)
  for (const t of [0, time, visitDuration]) assert.equal(doorAngle(t), 0)
})

test('the entire visit clears the invitation pair, bystanders and the other guest', () => {
  for (let frame = 0; frame <= visitDuration * 60; frame++) {
    const positions = pubGuests
      .map((guest) => visitPose(frame / 60, guest))
      .filter((p) => p.visible)
    for (const [i, p] of positions.entries()) {
      for (const person of [...Object.values(friends), ...neighbours]) {
        assert.ok(
          Math.hypot(pubDoor[0] + p.x - person.x, pubDoor[2] + p.z - person.z) >
            1.05,
        )
      }
      for (const other of positions.slice(i + 1)) {
        assert.ok(Math.hypot(p.x - other.x, p.z - other.z) > 1.05)
      }
    }
  }
})
