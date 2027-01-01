import test from 'node:test'
import assert from 'node:assert/strict'
import { scoreDart, segments, sleepTime } from '../src/projectTools.ts'
import { projects } from '../src/stories.ts'
test('all five projects offer a different offline interaction', () => {
  assert.deepEqual(
    projects.flat().map((s) => s.demo),
    ['gyms', 'anki', 'specter', 'pub', 'sleep'],
  )
})
test('dart rings, sectors and misses match the board', () => {
  assert.equal(scoreDart(0, 0), 50)
  assert.equal(scoreDart(7, 0), 25)
  assert.equal(scoreDart(91, 0), 0)
  assert.equal(scoreDart(0, -51), 60)
  assert.equal(scoreDart(0, 86), 6)
  segments.forEach((value, i) => {
    const theta = (i * Math.PI) / 10
    for (const [r, k] of [
      [26, 1],
      [50, 3],
      [70, 1],
      [86, 2],
    ])
      assert.equal(
        scoreDart(r * Math.sin(theta), -r * Math.cos(theta)),
        value * k,
      )
  })
})
test('bedtimes and alarms account for the buffer, midnight and noon', () => {
  assert.equal(sleepTime('07:00', 5, true), '11:15 PM')
  assert.equal(sleepTime('23:15', 5, false), '7:00 AM')
  assert.equal(sleepTime('14:45', 6, false), '12:00 AM')
  assert.equal(sleepTime('18:15', 4, true), '12:00 PM')
})
