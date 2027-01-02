import { test } from 'node:test'
import assert from 'node:assert/strict'
import { returnRoute } from '../src/returnRoute.ts'
for (const [zone, z] of [
  ['shops', 5.8],
  ['promenade', -7],
  ['park', 21.5],
]) {
  test(zone + ' residents walk locally and run after a distant drop', () => {
    const home = { x: 2, z }
    const near = returnRoute(zone, home, { x: 5, z })
    assert.equal(near.speed, 1.6)
    assert.equal(near.points.at(-1), home)
    assert.ok(returnRoute(zone, home, { x: 16, z }).speed > near.speed)
  })
}
test('crossing the promenade boundary triggers a run even very close to home', () => {
  const home = { x: 4, z: -6.5 }
  assert.equal(returnRoute('promenade', home, { x: 4, z: -4.4 }).far, false)
  assert.equal(returnRoute('promenade', home, { x: 4, z: -4.2 }).far, true)
})
test('return from the opposite side routes around the nearer end of the shops', () => {
  for (const sign of [-1, 1]) {
    const home = { x: sign * 10, z: -7 }
    const { points } = returnRoute('promenade', home, { x: 0, z: 11 })
    assert.equal(points[0].z, 8)
    assert.ok(points[1].x * sign > 19)
    assert.equal(points[1].x, points[2].x)
    assert.equal(points.at(-1), home)
  }
})

test('trips between the promenade and park use the Dundas crosswalk in both directions', () => {
  const north = { x: -10, z: -7 },
    south = { x: 4, z: 22 }
  const trip = returnRoute('promenade', north, south)
  assert.deepEqual(trip.points.slice(1, 3), [
    { x: 1.45, z: 18.8 },
    { x: 1.45, z: 7.6 },
  ])
  assert.deepEqual(
    returnRoute('park', south, north).points,
    trip.points.reverse(),
  )
})

test('shop roof drops approach the edge facing home', () => {
  const roof = { x: 0, z: -1, y: 7.37 }
  assert.ok(returnRoute('shops', { x: 1, z: 6 }, roof).points[0].z > 4)
  assert.ok(
    returnRoute('promenade', { x: 1, z: -6 }, { ...roof, z: 1 }).points[0].z <
      -4,
  )
})

test('outer streets return to the pickup point without a central-block detour', () => {
  for (const home of [
    { x: 44, z: 6 },
    { x: -30, z: -39 },
    { x: 21, z: 35 },
  ]) {
    const drop = { ...home, x: home.x + 1 }
    const near = returnRoute('district', home, drop)
    assert.deepEqual(near.points, [home])
    assert.equal(near.speed, 1.6)
    const far = returnRoute('district', home, { x: 0, z: 0 })
    assert.equal(far.points.at(-1), home)
    assert.ok(far.far)
  }
})
