import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3, Matrix4 } from 'three'
import { landingDust } from '../src/jumpEffects.ts'

test('one faint landing puff drifts out, fades and clears', () => {
  const world = new Group()
  const feet = new Vector3(3, 0, 4)
  const tween = landingDust(world, feet, () => {}).pause()
  assert.equal(world.children.length, 1)
  const [dust] = world.children
  assert.deepEqual(dust.position, feet)
  const matrix = new Matrix4()
  dust.getMatrixAt(0, matrix)
  const x = matrix.elements[12]
  const opacity = dust.material.opacity
  assert.ok(opacity < 0.5)
  tween.progress(0.5)
  dust.getMatrixAt(0, matrix)
  assert.ok(matrix.elements[12] > x)
  assert.ok(dust.material.opacity < opacity)
  tween.progress(1)
  assert.equal(world.children.length, 0)
})
test('interrupting a landing clears the dust', () => {
  const world = new Group()
  landingDust(world, new Vector3(), () => {}).kill()
  assert.equal(world.children.length, 0)
})
