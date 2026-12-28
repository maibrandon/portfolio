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
  assert.ok(darts.z + 1.48 < room.front)
  assert.ok(barEnd.z + 2.3 < near)
  for (const [x, z] of tables) {
    if (x + 2.5 < darts.playerX - 1) continue
    assert.ok(z + 1.26 < near)
    for (let i = 0; i < 3; i++) {
      assert.ok(
        z + chairRadius * Math.cos((i * 2 * Math.PI) / 3) + Math.SQRT1_2 < near,
      )
    }
  }
  assert.ok(dartTable[0] > darts.playerX)
  assert.ok(dartTable[0] < darts.boardX)
})
