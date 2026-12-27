import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3, Matrix4 } from 'three'
import { jumpEffects } from '../src/jumpEffects.ts'

test('a vault separates vertical trails, lands and clears after impact', () => {
  const scene = new Group()
  const effects = jumpEffects(scene, new Group(), () => {})
  const [burst, trails, dust] = scene.children[0].children
  effects.update(new Vector3(0, 5, 0), 0.3, 0)
  assert.ok(burst.visible && !trails.visible && !dust.visible)
  effects.update(new Vector3(0, 3, 0), 3, 0.3)
  assert.ok(!burst.visible && trails.visible)
  const offsets = new Set()
  for (let i = 0; i < 3; i++) {
    const matrix = new Matrix4()
    trails.getMatrixAt(i, matrix)
    offsets.add(matrix.elements[12])
  }
  assert.equal(offsets.size, 3)
  effects.update(new Vector3(), 0, 0.55)
  assert.ok(!trails.visible && dust.visible)
  effects.update(new Vector3(), 0, 0.9)
  assert.ok(!dust.visible)
  effects.finish()
  assert.equal(scene.children.length, 0)
})

test('interrupting a jump removes the effect group immediately', () => {
  const scene = new Group()
  const effects = jumpEffects(scene, new Group(), () => {})
  effects.update(new Vector3(0, 2, 0), 2, 0)
  effects.cancel()
  assert.equal(scene.children.length, 0)
})
