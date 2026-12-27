import { test } from 'node:test'
import assert from 'node:assert/strict'
import { traversal } from '../src/traversal.ts'

test('roof approach, upward push, flight past the wall and touchdown', () => {
  const trip = traversal(
    { x: 0, y: 7.37, z: 0 },
    [{ x: 0, z: 6 }],
    6,
    (_, z) => (z <= 3.3 ? 7.37 : 0),
  )
  const frames = Array.from({ length: 101 }, (_, i) =>
    trip.sample((trip.duration * i) / 100),
  )
  assert.ok(frames.every((p) => p.y >= p.floor))
  assert.ok(frames.some((p) => p.z < 3.3 && p.y > 7.6))
  assert.ok(frames.some((p) => p.z > 3.6 && p.y > 1 && p.y < 7))
  assert.equal(frames.at(-1).y, 0)
})
test('jump anticipates traffic crossing and clears it while airborne', () => {
  let now = 0
  const trip = traversal(
    { x: 0, y: 0, z: 0 },
    [{ x: 0, z: 12 }],
    6,
    (_, z, dt) =>
      Math.abs(z - 6) < 1.3 && Math.abs(now + dt - 1) < 0.25 ? 1.75 : 0,
  )
  now = 0.65
  assert.ok(trip.sample(now).y > 0)
  now = 1
  assert.ok(trip.sample(now).y >= 1.75)
  now = 2
  assert.equal(trip.sample(now).y, 0)
})

test('a destination just below the roof edge leaves time to finish falling', () => {
  const trip = traversal(
    { x: 0, y: 7.37, z: 0 },
    [{ x: 0, z: 3.7 }],
    6,
    (_, z) => (z <= 3.3 ? 7.37 : 0),
  )
  assert.ok(trip.duration > 1.5)
  assert.equal(trip.sample(trip.duration).y, 0)
})
