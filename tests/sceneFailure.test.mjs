import assert from 'node:assert/strict'
import test from 'node:test'
import {
  SceneImportError,
  TextureContextError,
  sceneFailure,
} from '../src/sceneFailure.ts'

const importing = (cause) =>
  sceneFailure(new SceneImportError('scene', { cause }))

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
