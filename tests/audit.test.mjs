import test from 'node:test'
import assert from 'node:assert/strict'
import { readingPosition } from '../src/readingPosition.ts'

const portrait = [0, 500, 1800, 2200, 3300]
const landscape = [0, 300, 940, 1100, 1700]

test('retain a section heading through rotation even with subpixel scrolling', () => {
  assert.equal(readingPosition(portrait, landscape, 1799.75), 940)
  assert.equal(readingPosition(landscape, portrait, 940), 1800)
})

test('preserve progress within an article rather than the whole page', () => {
  assert.equal(readingPosition(portrait, landscape, 2100), 1060)
  assert.equal(readingPosition(landscape, portrait, 1060), 2100)
  assert.equal(readingPosition(portrait, landscape, -20), 0)
})
