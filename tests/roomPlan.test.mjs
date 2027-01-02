import test from 'node:test'
import assert from 'node:assert/strict'
import {
  room,
  width,
  depth,
  boothZoom,
  wallOpacity,
  booths,
  tables,
  diningTables,
  foregroundTables,
  pendants,
  bar,
  barEnd,
  rearWindows,
} from '../src/roomPlan.ts'

test('zoom stays on the seating area and preserves the opening view', () => {
  for (const [w, h] of [
    [390, 844],
    [844, 390],
    [1024, 768],
    [1600, 820],
    [2560, 1080],
  ]) {
    const close = Math.min(w / 10, h / 7.6)
    const zoom = (progress) => boothZoom(w, h, close, progress)
    const opening = Math.min(w / 48, h / 26)
    for (const p of [0, 0.16, 0.21])
      assert.ok(Math.abs(zoom(p) - close * (opening / close) ** p) < 1e-8)
    for (let i = 1; i <= 100; i++)
      assert.ok(zoom(i / 100) < zoom((i - 1) / 100))
    assert.ok(w / zoom(1) < width)
    assert.ok(Math.hypot(w, h) / zoom(1) < Math.hypot(width, depth))
  }
})

test('ultrawide zoom never reverses as the view opens', () => {
  const zoom = (p) => boothZoom(3840, 1080, 1080 / 7.6, p)
  assert.ok(zoom(0) > zoom(0.25))
  assert.ok(zoom(0.25) > zoom(1))
  assert.ok(3840 / zoom(1) < width)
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
    assert.ok(Math.abs(x) > 6 || z < 0 || z - 2.4 > 7)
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

test('diners leave the service and dart tables free and scenery stays outside the room', () => {
  assert.equal(new Set(diningTables).size, diningTables.length)
  for (const seat of diningTables) {
    assert.ok(tables.includes(seat))
    assert.ok(seat !== tables[3] && seat !== tables[6])
  }
  for (const [x, z] of foregroundTables) {
    assert.ok(
      x < room.left - 2 ||
        x > room.right + 2 ||
        z < room.back - 2 ||
        z > room.front + 2,
    )
  }
})
