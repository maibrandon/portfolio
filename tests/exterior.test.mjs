import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Matrix4 } from 'three'
import { buildExterior } from '../src/exteriorModel.ts'
import { blockEncoder, decodeBlocks } from '../src/instanceData.ts'

test('exterior batches preserve every instance transform and linear colour after serialization', () => {
  const encoder = blockEncoder()
  const source = []
  const exterior = buildExterior((items) => {
    source.push(items)
    return encoder.encode(items)
  })
  const palette = JSON.parse(JSON.stringify(encoder.palette()))
  const batches = [
    ...Object.values(exterior.city).flat(),
    ...exterior.architecture.flatMap(({ solid, lit, roofs }) => [
      ...solid,
      ...lit,
      ...roofs,
    ]),
    ...exterior.roadBlocks,
    ...exterior.bookBlocks,
  ]
  assert.equal(batches.length, source.length)
  for (const [i, batch] of batches.entries()) {
    const { matrices, colors } = decodeBlocks(
      JSON.parse(JSON.stringify(batch)),
      palette,
    )
    assert.equal(batch.count, source[i].length)
    source[i].forEach(([x, y, z, w, h, d, c], j) => {
      const matrix = new Matrix4().makeScale(w, h, d).setPosition(x, y, z)
      assert.deepEqual(
        matrices.subarray(j * 16, j * 16 + 16),
        Float32Array.from(matrix.elements),
      )
      assert.deepEqual(
        colors.subarray(j * 3, j * 3 + 3),
        Float32Array.from(new Color(c).toArray()),
      )
    })
  }
})
