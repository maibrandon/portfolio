import test from 'node:test'
import assert from 'node:assert/strict'
import { crossingDelay, groundRoute } from '../src/groundRoute.ts'
import { traversal } from '../src/traversal.ts'

for (const roof of [0, 7]) {
  test(
    roof
      ? 'hop from roof directly to ground beside a tree'
      : 'walk around the tree without a jump',
    () => {
      const drop = { x: 0, y: roof, z: 0 }
      const home = { x: 0, z: 9 }
      const height = (x, z) =>
        z <= 3 ? roof : Math.hypot(x, z - 5) < 1.4 ? 4 : 0
      const route = groundRoute(drop, [{ x: 0, z: 5 }, home], height)
      const path = traversal(drop, route, 6, height)
      let landed = false
      for (let i = 0; i <= 200; i++) {
        const p = path.sample((i * path.duration) / 200)
        assert.notEqual(p.floor, 4)
        if (landed || !roof) assert.equal(p.y, 0)
        if (p.y === 0) landed = true
      }
      assert.ok(landed)
      assert.deepEqual(route.at(-1), home)
    },
  )
}

test('wait for the car at the curb and cross on foot', () => {
  let now = 0
  const height = (_, z, dt) =>
    Math.abs(z - 13) < 1.5 && now + dt < 1.4 ? 1.75 : 0
  const from = { x: 1, y: 0, z: 7.6 },
    to = { x: 1, z: 18.8 }
  const trip = traversal(from, [to], 6, height, (a, b, start, span) =>
    crossingDelay(a, b, start, span, height),
  )
  assert.ok(trip.sample(0.1).waiting)
  for (now = 0; now < trip.duration; now += 0.03)
    assert.equal(trip.sample(now).y, 0)
  assert.equal(trip.sample(trip.duration).z, to.z)
})

test('diagonal shop-corner returns avoid even a grazing tree cell in either direction', () => {
  const tree = (x, z) =>
    Math.floor(x * 6) === 1 && Math.floor(z * 6) === 0 ? 4.7 : 0
  const a = { x: 0.003, z: 0 },
    b = { x: 1.003, z: 1 }
  for (const [drop, home] of [
    [a, b],
    [b, a],
  ]) {
    const route = groundRoute(drop, [home], tree)
    assert.ok(route.length > 1)
    const trip = traversal({ ...drop, y: 0 }, route, 12, tree)
    for (let i = 0; i <= 100; i++)
      assert.equal(trip.sample((trip.duration * i) / 100).y, 0)
    assert.deepEqual(route.at(-1), home)
  }
})
