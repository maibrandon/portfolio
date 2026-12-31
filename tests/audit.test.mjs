import test from 'node:test'
import assert from 'node:assert/strict'
import { introDuration, introTiming } from '../src/introTiming.ts'
import { readingPosition } from '../src/readingPosition.ts'

test('the scene warms back up before the intro dissolves', () => {
  const { delay, holdFor } = introTiming(650, false)
  assert.equal(delay + 650, introDuration)
  assert.ok(holdFor > 0)
  assert.equal(delay - holdFor, 180)
})

test('late and reduced motion arrivals never pause the renderer', () => {
  assert.deepEqual(introTiming(introDuration - 200, false), {
    delay: 200,
    holdFor: 0,
  })
  assert.deepEqual(introTiming(introDuration + 50, false), {
    delay: 0,
    holdFor: 0,
  })
  assert.deepEqual(introTiming(10, true), { delay: 0, holdFor: 0 })
})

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
