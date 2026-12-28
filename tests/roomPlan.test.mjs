import test from 'node:test'
import assert from 'node:assert/strict'
import {
  room,
  width,
  depth,
  planSize,
  booths,
  tables,
  pendants,
  bar,
  barEnd,
  rearWindows,
} from '../src/roomPlan.ts'

test('the overview keeps all four corners in frame throughout a turn', () => {
  for (let degrees = 0; degrees <= 360; degrees++) {
    const yaw = (degrees * Math.PI) / 180
    const size = planSize(yaw)
    for (const x of [-width / 2 - 0.21, width / 2 + 0.21])
      for (const z of [-depth / 2 - 0.21, depth / 2 + 0.21]) {
        assert.ok(
          Math.abs(x * Math.cos(yaw) - z * Math.sin(yaw)) < size.width / 2,
        )
        assert.ok(
          Math.abs(z * Math.cos(yaw) + x * Math.sin(yaw)) < size.height / 2,
        )
      }
  }
})
test('align rear seating, hanging lights, and the two counter edges', () => {
  assert.deepEqual(
    booths.slice(0, 2).map(([x]) => x),
    rearWindows,
  )
  for (const [x, z] of pendants)
    assert.ok([...booths, ...tables].some(([a, b]) => a === x && b === z))
  assert.ok(Math.abs(barEnd.x - 3.14 - (bar.x - 0.81)) < 1e-6)
  assert.ok(Math.abs(barEnd.z - 0.81 - (bar.z + bar.length / 2 + 0.14)) < 1e-6)
})
test('keep table seating within the floor and off the front walking aisle', () => {
  for (const [x, z] of tables) {
    assert.ok(
      x - 2.3 > room.left &&
        x + 2.3 < room.right &&
        z - 2.3 > room.back &&
        z + 2.3 < room.front,
    )
    assert.ok(Math.abs(x) > 6 || z < 0)
  }
})
