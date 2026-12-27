import test from 'node:test'
import assert from 'node:assert/strict'
import { doorAngle, visitDuration, visitPose } from '../src/visit.ts'
import { pubGuests } from '../src/districtPlan.ts'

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
  const [left, right] = pubGuests.map((guest) => visitPose(time, guest))
  assert.ok(left.x < right.x && left.yaw > 0 && right.yaw < 0)
  for (const t of [0, time, visitDuration]) assert.equal(doorAngle(t), 0)
})
