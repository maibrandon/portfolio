import assert from 'node:assert/strict'
import test from 'node:test'
import { experience } from '../src/experience.ts'
import { rolePages } from '../src/rolePages.ts'

test('balances the last spread and keeps Nike opposite theScore when possible', () => {
  const roles = experience.flat()
  for (const [height, counts] of [
    [1200, [1, 2, 1]],
    [680, [1, 2, 1]],
    [679, [1, 2, 1]],
    [500, [1, 1, 2]],
    [350, [1, 1, 2]],
  ]) {
    const pages = rolePages(roles, [100, 300, 200, 140], height, 20)
    assert.deepEqual(pages.map((page) => page.length), counts)
    assert.deepEqual(pages.flat(), roles)
  }
})
