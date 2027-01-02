import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Group, Matrix4, Mesh, MeshStandardMaterial } from 'three'
import { sphere } from '../src/batch.ts'
import { crowdBatch } from '../src/crowdBatch.ts'

test('walking and held poses use the original rig, even after visibility changes', () => {
  const root = new Group()
  root.position.x = 12
  const walkers = ['red', 'blue'].map((color) => {
    const walker = new Group()
    const arm = new Group()
    const hand = new Mesh(sphere, new MeshStandardMaterial({ color }))
    hand.position.y = 1
    arm.add(hand)
    walker.add(arm)
    root.add(walker)
    return walker
  })
  const crowd = crowdBatch(root, walkers)
  const batch = root.children.find(
    (o) => o.isInstancedMesh && o.geometry === sphere,
  )
  crowd.update()
  assert.equal(batch.count, 2)
  walkers[0].visible = false
  walkers[1].position.x = 5
  walkers[1].children[0].rotation.z = Math.PI / 2
  crowd.update()
  const matrix = new Matrix4()
  batch.getMatrixAt(0, matrix)
  assert.equal(matrix.elements[12], 4)
  assert.equal(batch.count, 1)
  assert.equal(batch.instanceColor.getZ(0), 1)
  walkers[1].visible = false
  crowd.update()
  assert.equal(batch.visible, false)
  crowd.dispose()
  assert.deepEqual(root.children, walkers)
  assert.ok(walkers.every((w) => w.children[0].children[0].visible))
})
