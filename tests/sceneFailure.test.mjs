import assert from 'node:assert/strict'
import test from 'node:test'
import {
  SceneImportError,
  TextureContextError,
  sceneFailure,
} from '../src/sceneFailure.ts'

const importing = (cause) => sceneFailure(new SceneImportError(cause))

test('classifies dynamic import network errors across browsers', () => {
  for (const message of [
    'Failed to fetch dynamically imported module: /assets/Stage.js',
    'error loading dynamically imported module',
    'Importing a module script failed.',
  ]) {
    assert.equal(importing(new TypeError(message)), 'download')
  }
})

test('module evaluation and canvas failures stay distinct from downloads', () => {
  assert.equal(importing(new Error('initializing scene')), 'module')
  assert.equal(importing(new TextureContextError()), 'canvas')
  assert.equal(sceneFailure(new TextureContextError()), 'canvas')
  assert.equal(
    sceneFailure(new Error('Error creating WebGL context.')),
    'webgl',
  )
  assert.equal(sceneFailure(new Error('scene render')), 'scene')
  assert.equal(sceneFailure(null), 'scene')
})

test('uses only the matching HTTP response and keeps missing timing data generic', (t) => {
  const url = 'https://example.org/assets/Stage-old.js'
  const failure = new TypeError(
    'Failed to fetch dynamically imported module: ' + url,
  )
  t.mock.method(performance, 'getEntriesByName', (name, type) => {
    if (name !== url || type !== 'resource') return []
    return [{ responseStatus: 200 }, { responseStatus: 404 }]
  })
  assert.equal(importing(failure), 'download-404')
  assert.equal(importing(new TypeError(failure.message + '?other')), 'download')
  assert.equal(importing(new Error('evaluation failed ' + url)), 'module')
})
