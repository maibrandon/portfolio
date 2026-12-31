import test from 'node:test'
import assert from 'node:assert/strict'
import {
  room,
  width,
  depth,
  planSize,
  wallOpacity,
  buildingOpacity,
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

test('cutaway hides near walls and restores them in the overhead plan', () => {
  const view = (x, y, z) => [...Array(8).fill(0), x, y, z]
  const right = view(1, 0, 0)
  assert.equal(wallOpacity(right, -Math.PI / 2), 0)
  assert.equal(wallOpacity(right, Math.PI / 2), 1)
  assert.equal(wallOpacity(view(0, 0, -1), 0), 0)
  assert.equal(wallOpacity(view(0, 0, 1), 0), 1)
  assert.equal(wallOpacity(view(Math.sqrt(0.99), 0, -0.1), 0), 0.5)
  assert.equal(wallOpacity(view(0, 0.98, -0.199), 0), 1)
})

test('only foreground buildings in the pub sightline fade during street turns', () => {
  const side = [0, 0, -1, 0, 0, 0, 0, 0, 0.96, 0.28, 0]
  const shop = [13, 0, 12, 10, 12]
  assert.equal(buildingOpacity(side, shop), 0)
  assert.equal(buildingOpacity(side, [-13, 0, 12, 10, 12]), 1)
  assert.equal(buildingOpacity(side, [13, 20, 12, 10, 12]), 1)
  assert.equal(buildingOpacity([...side.slice(0, 8), 0, 1, 0], shop), 1)
})

test('the front approach stays opaque even at low pitch', () => {
  for (const angle of [-0.5, -0.35, 0, 0.35, 0.5]) {
    const c = Math.cos(angle)
    const s = Math.sin(angle)
    const camera = [c, 0, -s, 0, 0, 0, 0, 0, s * 0.96, 0.28, c * 0.96]
    const foreground = [30 * s, 30 * c, 12, 10, 15]
    assert.equal(buildingOpacity(camera, foreground), 1)
  }
})
