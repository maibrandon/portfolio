import test from 'node:test'
import assert from 'node:assert/strict'
import { stroll } from '../src/stroll.ts'
import { walkers } from '../src/districtPlan.ts'

test('greeting partners stop, face one another, exchange waves and pass', () => {
  const a = stroll(5.6, 1),
    b = stroll(5.6, -1)
  assert.ok(a.x < b.x && Math.cos(a.yaw) < 0 && Math.cos(b.yaw) > 0)
  assert.ok(a.wave > 1 && b.wave > 1)
  assert.equal(a.step, 0)
  assert.equal(stroll(6, 1).x, a.x)
  assert.ok(stroll(8, 1).x > stroll(8, -1).x)
})

test('neighbours stay on the promenade and the dog stops to sniff before continuing', () => {
  for (let frame = 0; frame < 26 * 60; frame++) {
    for (const w of walkers) {
      const pose = stroll(frame / 60 + w.phase, w.lane)
      assert.ok(Math.abs(w.center + pose.x) <= 18)
    }
  }
  const dog = (t) => stroll(t, 1, true)
  assert.equal(dog(9).sniff, 1)
  assert.equal(dog(9).x, dog(9.5).x)
  assert.ok(dog(11).x > dog(9).x)
  assert.equal(dog(0).x, dog(46).x)
})
