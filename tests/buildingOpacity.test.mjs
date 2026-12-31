import test from 'node:test'
import assert from 'node:assert/strict'
import { buildingOpacity, buildings } from '../src/districtPlan.ts'

function view(angle, elevation) {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const h = Math.cos(elevation)
  return [c, 0, -s, 0, 0, 0, 0, 0, s * h, Math.sin(elevation), c * h]
}

test('all three buildings across the park clear low front views and return above it', () => {
  const row = buildings.filter(([, z]) => z >= 47)
  assert.equal(row.length, 3)
  for (const [x, z, w, d, floors] of row) {
    const lot = [x, z, w, d, floors * 2.93 + 2.5]
    for (const angle of [-0.1, 0, 0.1]) {
      assert.equal(buildingOpacity(view(angle, 0.25), lot), 0)
      assert.equal(buildingOpacity(view(angle, 0.9), lot), 1)
    }
    assert.equal(buildingOpacity(view(Math.PI, 0.25), lot), 1)
  }
})

test('side and rear views protect the gardens without hiding off-axis lots', () => {
  const side = view(Math.PI / 2, 0.25)
  assert.equal(buildingOpacity(side, [39, -14, 14, 10, 14]), 0)
  assert.equal(buildingOpacity(side, [39, -36, 14, 10, 14]), 1)
  assert.equal(buildingOpacity(view(Math.PI, 0.25), [0, -38, 15, 16, 29]), 0)
  assert.equal(
    buildingOpacity(view(Math.PI / 4, 0.15), [53, -15, 10, 8, 24]),
    1,
  )
})
