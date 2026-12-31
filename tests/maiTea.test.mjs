import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildMaiTea } from '../src/maiTeaModel.ts'

test('Mai Tea ships complete instance buffers for the shared street primitives', () => {
  const model = JSON.parse(JSON.stringify(buildMaiTea()))
  for (const [shape, count] of Object.entries({
    cube: 58,
    tube: 35,
    sphere: 36,
  })) {
    const { matrices, colors } = model[shape]
    assert.equal(matrices.length, count * 16)
    assert.equal(colors.length, count * 3)
    assert.ok(matrices.every(Number.isFinite))
    assert.ok(colors.every(Number.isFinite))
  }
})
