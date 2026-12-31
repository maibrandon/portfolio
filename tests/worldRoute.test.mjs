import test from 'node:test'
import assert from 'node:assert/strict'
import { readWorld, scene, transition, worldUrl } from '../src/worldRoute.ts'

test('shared books open directly with a local exit to the booth', () => {
  for (const id of [
    'about',
    'experience',
    'projects',
    'leadership',
    'interests',
    'contact',
  ]) {
    const book = readWorld('#' + id, null)
    assert.equal(worldUrl(book), '/#' + id)
    assert.deepEqual(transition(book, 'Booth'), {
      action: 'replace',
      route: scene('Booth'),
    })
  }
})
test('one history entry keeps the origin across section changes and reloads', () => {
  for (const origin of ['Home', 'Booth']) {
    const first = transition(scene(origin), 'Experience')
    assert.equal(first.action, 'push')
    const next = transition(first.route, 'Projects')
    assert.equal(next.action, 'replace')
    assert.equal(transition(next.route, 'Projects'), null)
    const restored = readWorld('#projects', next.route)
    assert.deepEqual(restored, next.route)
    assert.equal(transition(restored, origin).action, 'back')
    assert.equal(readWorld('', scene(origin)).page, origin)
  }
})
test('unknown links fall back safely and a copied hash wins over stale history', () => {
  assert.deepEqual(readWorld('#removed', scene('Booth')), scene('Home'))
  assert.deepEqual(
    readWorld('#About', scene('Home')),
    readWorld('#about', null),
  )
  assert.equal(transition(scene('Home'), 'removed'), null)
})
