import test from 'node:test'
import assert from 'node:assert/strict'
import {
  Color,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Vector3,
} from 'three'
import { batchParts, cube } from '../src/batch.ts'
import { groupBlocks } from '../src/spatial.ts'

test('rigid instances keep transforms, colours and shadows through setup and cleanup', () => {
  const group = new Group()
  group.position.set(-13, 0, 2)
  group.rotation.y = 0.7
  const nested = new Group()
  nested.rotation.x = 0.3
  group.add(nested)
  const parts = ['red', 'blue', 'yellow'].map((color, i) => {
    const mesh = new Mesh(cube, new MeshStandardMaterial({ color }))
    mesh.castShadow = mesh.receiveShadow = true
    mesh.position.set(i, 1, 2)
    mesh.scale.set(2, 1, 3)
    nested.add(mesh)
    return mesh
  })
  const other = new Mesh(cube, new MeshStandardMaterial({ transparent: true }))
  other.castShadow = other.receiveShadow = true
  nested.add(other)
  for (let cycle = 0; cycle < 2; cycle++) {
    const restore = batchParts(group)
    const batch = group.children[1]
    assert.equal(batch.count, 3)
    assert.ok(batch.castShadow && batch.receiveShadow && other.visible)
    group.position.x += 4
    group.updateMatrixWorld(true)
    parts.forEach((mesh, i) => {
      const matrix = new Matrix4(),
        color = new Color()
      batch.getMatrixAt(i, matrix)
      batch.getColorAt(i, color)
      assert.equal(mesh.visible, false)
      assert.ok(color.equals(mesh.material.color))
      const point = new Vector3(1, 1, 1)
      const actual = point
        .clone()
        .applyMatrix4(matrix)
        .applyMatrix4(batch.matrixWorld)
      assert.ok(actual.distanceTo(point.applyMatrix4(mesh.matrixWorld)) < 1e-5)
    })
    let disposed = false
    batch.addEventListener('dispose', () => {
      disposed = true
    })
    restore()
    assert.ok(disposed && parts.every((mesh) => mesh.visible))
    assert.equal(group.children.length, 1)
  }
})

test('spatial grouping preserves all blocks exactly once across signed boundaries', () => {
  const items = [-41, -9, 0, 9, 11, 42].map((x) => [x, 0, 1, 4, 2, 3, 'red'])
  const groups = groupBlocks(items, 20)
  assert.equal(groups.size, 4)
  assert.deepEqual([...groups.values()].flat(), items)
})
