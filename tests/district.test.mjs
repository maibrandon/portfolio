import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildings,
  gardens,
  sideRoads,
  roadWidth,
  northRoad,
  promenade,
  neighbours,
} from '../src/districtPlan.ts'
import { spans } from '../src/transit.ts'

test('side streets are clear of buildings and overhead supports', () => {
  for (const street of sideRoads) {
    for (const pole of spans) assert.ok(Math.abs(pole - street) > roadWidth / 2)
    for (const [x, z, w, d] of buildings) {
      assert.ok(Math.abs(x - street) > (roadWidth + w) / 2)
      assert.ok(Math.abs(z - northRoad) > (roadWidth + d) / 2)
    }
  }
})
test('garden paths meet the promenade and leave a clear pedestrian lane', () => {
  assert.ok(
    Math.abs(
      gardens.z + gardens.depth / 2 - (promenade.z - promenade.width / 2),
    ) < 1e-6,
  )
  for (const [, z, size] of promenade.trees)
    assert.ok(Math.abs(z) - size > 0.75)
  for (const person of neighbours) assert.ok(Math.abs(person.x - 1.41) > 1.24)
})
