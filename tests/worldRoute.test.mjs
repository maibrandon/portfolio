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
  ]) {
    const book = readWorld('/', '#' + id, null)
    assert.equal(worldUrl(book), '/pub#' + id)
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
    const restored = readWorld('/pub', '#projects', next.route)
    assert.deepEqual(restored, next.route)
    assert.equal(transition(restored, origin).action, 'back')
    assert.equal(
      readWorld(worldUrl(scene(origin)), '', scene(origin)).page,
      origin,
    )
  }
})
test('legacy Contact links land on About', () => {
  assert.equal(worldUrl(readWorld('/pub', '#contact', null)), '/pub#about')
  assert.equal(worldUrl(readWorld('/', '#Contact', null)), '/pub#about')
  assert.equal(transition(scene('Booth'), 'Contact'), null)
})

test('unknown links fall back safely and a copied hash wins over stale history', () => {
  assert.deepEqual(readWorld('/', '#removed', scene('Booth')), scene('Home'))
  assert.deepEqual(
    readWorld('/', '#About', scene('Home')),
    readWorld('/', '#about', null),
  )
  assert.equal(transition(scene('Home'), 'removed'), null)
})

test('scene links and history distinguish the booth from the street', () => {
  const street = scene('Home')
  const booth = scene('Booth')
  assert.equal(worldUrl(street), '/outside')
  assert.equal(worldUrl(booth), '/pub')
  assert.deepEqual(readWorld('/pub', '', street), booth)
  assert.deepEqual(readWorld('/outside', '', booth), street)
  assert.deepEqual(transition(street, 'Booth'), {
    action: 'push',
    route: booth,
  })
  assert.deepEqual(transition(booth, 'Home'), { action: 'push', route: street })
  assert.deepEqual(readWorld('/pub', '#unknown', null), booth)
  assert.deepEqual(
    readWorld('/pub', '#interests', null),
    readWorld('/', '#interests', null),
  )
})
