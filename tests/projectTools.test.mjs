import test from 'node:test'
import assert from 'node:assert/strict'
import { scoreDart, segments, sleepOptions } from '../src/projectTools.ts'
import { projects } from '../src/stories.ts'
test('four projects offer a demo; Brandon’s Pub lists easter eggs instead', () => {
  assert.deepEqual(
    projects.flat().map((s) => s.demo),
    ['gyms', 'anki', 'specter', undefined, 'sleep'],
  )
  const pub = projects.flat().find((s) => s.title === 'Brandon’s Pub')
  assert.equal(pub.bullets.length, 3)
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
test('Sleep now matches Mai Sleep at 4:13 PM and rolls over midnight', () => {
  const results = sleepOptions(new Date(2027, 0, 1, 16, 13), false)
  assert.deepEqual(
    results.map(({ time }) => [
      time.getDate(),
      time.getHours(),
      time.getMinutes(),
    ]),
    [
      [2, 1, 27],
      [1, 23, 57],
      [1, 22, 27],
      [1, 20, 57],
      [1, 19, 27],
      [1, 17, 57],
    ],
  )
  assert.deepEqual(
    results.map((r) => r.quality),
    ['Best', 'Best', 'Good', 'Okay', 'Short', 'Short'],
  )
})

test('wake targets give four bedtimes, including the previous day', () => {
  const results = sleepOptions(new Date(2027, 0, 2, 8, 0), true)
  assert.deepEqual(
    results.map((r) => r.count),
    [6, 5, 4, 3],
  )
  assert.equal(+results[0].time, +new Date(2027, 0, 1, 22, 46))
  assert.equal(+results[3].time, +new Date(2027, 0, 2, 3, 16))
  assert.equal(
    +sleepOptions(new Date(2027, 0, 1, 2, 46), false)[0].time,
    +new Date(2027, 0, 1, 12, 0),
  )
})
