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

test('neighbours stay within their routes and the dog stops to sniff before continuing', () => {
  for (let frame = 0; frame < 26 * 60; frame++) {
    for (const w of walkers) {
      const pose = stroll(frame / 60 + w.phase, w.lane, false, w.shop)
      assert.ok(Math.abs(w.center + pose.x) <= 18)
    }
  }
  const dog = (t) => stroll(t, 1, true)
  assert.equal(dog(9).sniff, 1)
  assert.equal(dog(9).x, dog(9.5).x)
  assert.ok(dog(11).x > dog(9).x)
  assert.equal(dog(0).x, dog(46).x)
})

test('shoppers stop facing the windows on both passes and keep the pub entrance clear', () => {
  for (const w of walkers.filter((w) => w.shop)) {
    for (const t of [3, 11]) {
      const pose = stroll(t, w.lane, false, true)
      assert.equal(pose.wave, 0)
      assert.equal(Math.cos(pose.yaw), -1)
    }
    for (let t = 0; t < 16; t += 0.1) {
      assert.ok(Math.abs(w.center + stroll(t, w.lane, false, true).x) > 3)
    }
  }
})

import { backgroundStroll } from '../src/stroll.ts'
import { backgroundWalkers } from '../src/districtPlan.ts'

test('background pedestrians cover every visible street', () => {
  assert.ok(backgroundWalkers.length >= 20)
  // Both side streets, inner and outer sidewalks.
  for (const x of [-30.2, -21.3, 21.3, 30.2])
    assert.ok(
      backgroundWalkers.some(
        (w) => w.axis === 'z' && Math.abs(w.fixed - x) < 1,
      ),
      `side street x=${x}`,
    )
  // North street, both sidewalks.
  for (const z of [-28.7, -19.3])
    assert.ok(
      backgroundWalkers.some(
        (w) => w.axis === 'x' && Math.abs(w.fixed - z) < 1,
      ),
      `north street z=${z}`,
    )
  // Far Dundas sidewalks beyond the side streets.
  assert.ok(
    backgroundWalkers.some((w) => w.axis === 'x' && w.to <= -32),
  )
  assert.ok(
    backgroundWalkers.some((w) => w.axis === 'x' && w.from >= 32),
  )
})

test('background pedestrians stay on their segment and turn at the ends', () => {
  for (const w of backgroundWalkers) {
    const length = w.to - w.from
    for (let t = 0; t < 90; t += 0.37) {
      const pose = backgroundStroll(length, w.phase, w.speed, t)
      assert.ok(pose.offset >= 0 && pose.offset <= length)
      assert.ok(pose.blend >= 0 && pose.blend <= 1)
    }
  }
  const length = 20
  assert.equal(backgroundStroll(length, 0, 1.5, 0).blend, 0)
  // Pass (13.98s) plus planted dwell (0.85s) completes the turn.
  assert.equal(backgroundStroll(length, 0, 1.5, 14.84).blend, 1)
  assert.ok(backgroundStroll(length, 0, 1.5, 29.67).offset < 0.01)
})

test('background pedestrians decelerate, turn planted, and accelerate out', () => {
  const length = 20
  const speed = 1.5
  const pose = (t) => backgroundStroll(length, 0, speed, t)
  // Cruise speed is reached mid-segment and never exceeded.
  let maxVelocity = 0
  for (let t = 0; t < 40; t += 0.05)
    maxVelocity = Math.max(maxVelocity, pose(t).velocity)
  assert.ok(maxVelocity <= 1.001 && maxVelocity > 0.99)
  // Facing only changes while planted at an end (velocity zero).
  for (let t = 0; t < 40; t += 0.05) {
    const a = pose(t)
    const b = pose(t + 0.05)
    if (Math.abs(b.blend - a.blend) > 0.001)
      assert.ok(
        a.velocity < 0.08,
        `blend changed at speed ${a.velocity} (t=${t})`,
      )
  }
  // The turn completes and the walker returns to the start.
  assert.equal(pose(0).offset, 0)
  assert.ok(Math.abs(pose(13.99).offset - length) < 0.01)
  // Stride settles while planted.
  assert.ok(Math.abs(pose(14).step) <= 0.16)
})
