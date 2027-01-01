import test from 'node:test'
import assert from 'node:assert/strict'
import {
  darts,
  chairRadius,
  dartTable,
  tables,
  barEnd,
  room,
} from '../src/roomPlan.ts'

test('The throwing lane clears the counter, table tops and all chair corners', () => {
  const near = darts.z - 1
  const far = darts.z + 1
  assert.ok(darts.z + 1.48 < room.front)
  assert.ok(barEnd.z + 2.3 < near)
  for (const [x, z] of tables) {
    if (x + 2.5 < darts.playerX - 1) continue
    assert.ok(z + 1.26 < near || z - 1.26 > far)
    for (let i = 0; i < 3; i++) {
      const seat = z + chairRadius * Math.cos((i * 2 * Math.PI) / 3)
      assert.ok(seat + Math.SQRT1_2 < near || seat - Math.SQRT1_2 > far)
    }
  }
  assert.ok(dartTable[0] > darts.playerX)
  assert.ok(dartTable[0] < darts.boardX)
})

import {
  throwingArm,
  dartPose,
  releaseTime,
  flightTime,
  shoulder,
} from '../src/dartThrow.ts'

test('The right hand drives up and forward through release before following through', () => {
  assert.ok(shoulder.x < 0)
  const before = throwingArm(releaseTime - 0.03),
    after = throwingArm(releaseTime + 0.03)
  assert.ok(after.height > before.height)
  assert.ok(after.forward > before.forward)
  const start = dartPose(releaseTime, darts, 0.34, -0.47)
  const free = dartPose(releaseTime + 0.05, darts, 0.34, -0.47)
  assert.ok(free.x > start.x && free.y > start.y)
  const hit = dartPose(releaseTime + flightTime, darts, 0.34, -0.47)
  assert.equal(hit.x, darts.boardX)
  assert.equal(hit.y, darts.y + 0.34)
  assert.equal(hit.z, darts.z - 0.47)
})
