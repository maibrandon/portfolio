import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createOrbitInput } from '../src/orbit.ts'

test('small inputs hold partial angles and reversing retraces the orbit', () => {
  const input = createOrbitInput()
  assert.equal(input.move(-8, 1024, true, true), 1 / 128)
  assert.equal(input.move(-120, 1024, true, false), 1 / 8)
  assert.equal(input.move(0, 1024, true, true), 1 / 8)
  assert.equal(input.move(120, 1024, true, true), 1 / 128)
  assert.equal(input.move(-1500, 1024, true, true), 1)
})
test('reaching the door consumes the rest of the gesture', () => {
  const input = createOrbitInput()
  input.reset(1)
  assert.equal(input.move(1400, 1024, true, true), 0)
  assert.equal(input.move(200, 1024, true, false), 0)
  assert.equal(input.move(70, 1024, true, true), 'enter')
})
test('small booth scrolls do not exit and exit momentum stays at the door', () => {
  const input = createOrbitInput()
  input.reset(0.35)
  const wheel = (delta, ms, fresh = false) =>
    input.move(delta, 1024, false, fresh, false, ms)
  assert.equal(wheel(-1024, 0, true), 1)
  assert.equal(wheel(-500, 200), 1)
  assert.equal(wheel(-500, 440, true), 1)
  assert.equal(wheel(-500, 500), 1)
  assert.equal(wheel(-100, 1200, true), 1)
  assert.equal(wheel(-90, 1250), 'exit')
  input.reset(0)
  assert.equal(input.move(-120, 1024, true, false), 0)
})

import { dragAngle, dragAxis, nearestAngle } from '../src/orbit.ts'

test('a half turn shows the rear and a reversed drag returns to the starting angle', () => {
  const rear = dragAngle(-600, 1200)
  assert.equal(rear, Math.PI)
  assert.equal(rear + dragAngle(600, 1200), 0)
  assert.equal(dragAngle(-800, 2560), Math.PI)
})
test('small pointer jitter stays a click and touch drags lock their dominant axis', () => {
  assert.equal(dragAxis(2, 2, false), null)
  assert.equal(dragAxis(20, 3, true), 'horizontal')
  assert.equal(dragAxis(2, 20, true), 'vertical')
  assert.equal(dragAxis(20, 3, false), 'horizontal')
})
test('returning to the entrance after full rotations takes the shortest path', () => {
  const from = 6 * Math.PI + 0.1
  assert.ok(Math.abs(nearestAngle(from, 0) - from + 0.1) < 1e-9)
})

test('close rear view arcs out for clearance and stops at the door', () => {
  const input = createOrbitInput(0.48)
  input.turn(Math.PI)
  const halfway = input.move(500, 1000, true, true)
  assert.ok(halfway > 0.4 && halfway < 0.5)
  assert.ok(input.yaw > 0 && input.yaw < Math.PI / 2)
  assert.equal(input.move(500, 1000, true, false), 0)
  assert.equal(input.yaw, 0)
  assert.equal(input.move(100, 1000, true, false), 0)
  assert.equal(input.move(100, 1000, true, true), 'enter')
})

test('rear overview takes the shorter arc and reverses continuously', () => {
  const input = createOrbitInput(0.48)
  input.reset(1)
  input.turn(Math.PI)
  const first = input.move(250, 1000, true, true)
  const heading = input.yaw + 0.48 * first
  assert.ok(heading < 0 && heading > -Math.PI + 0.48)
  assert.ok(first > 0.85)
  input.move(250, 1000, true, false)
  assert.equal(input.move(-250, 1000, true, true), first)
  assert.ok(Math.abs(input.yaw + 0.48 * first - heading) < 1e-10)
})

import { openingProgress } from '../src/world.ts'

test('the opening view allows a small first scroll in either direction', () => {
  const input = createOrbitInput()
  for (const delta of [-10, 10]) {
    input.reset(openingProgress)
    assert.equal(
      input.move(delta, 1000, true, true),
      openingProgress - delta / 1000,
    )
  }
})

import { createTwoFingerGesture } from '../src/orbit.ts'

const left = (x, y = 0) => ({ identifier: 1, clientX: x, clientY: y })
const right = (x, y = 0) => ({ identifier: 2, clientX: x, clientY: y })

test('bringing fingers together pulls back, spreading approaches and release stops tracking', () => {
  const gesture = createTwoFingerGesture()
  gesture.start(left(0), right(100))
  assert.equal(gesture.move(left(0), right(103), 390), undefined)
  const close = gesture.move(left(15), right(85), 390)
  const far = gesture.move(left(0), right(100), 390)
  assert.equal(close.turn, 0)
  assert.ok(close.zoom < 0)
  assert.ok(far.zoom > 0)
  assert.equal(close.fresh, true)
  assert.equal(far.fresh, false)
  assert.ok(Math.abs(close.zoom + far.zoom) < 1e-8)
  gesture.end()
  assert.equal(gesture.move(left(0), right(150), 390), undefined)
})

test('left finger up and right down turns despite widening separation and reversed touch order', () => {
  const gesture = createTwoFingerGesture()
  gesture.start(left(0), right(100))
  const first = gesture.move(right(100, 15), left(0, -15), 390)
  const more = gesture.move(left(0, -170), right(100, 170), 390)
  const back = gesture.move(left(0), right(100), 390)
  assert.deepEqual([first.zoom, more.zoom, back.zoom], [0, 0, 0])
  assert.ok(first.turn > 0 && more.turn > 0 && back.turn < 0)
  assert.ok(Math.abs(first.turn + more.turn + back.turn) < 1e-8)
})

test('twist stays continuous across the angle boundary', () => {
  const gesture = createTwoFingerGesture()
  gesture.start(left(100), right(0, 10))
  const step = gesture.move(left(100), right(0, -10), 390)
  assert.equal(step.zoom, 0)
  assert.ok(step.turn > 0 && step.turn < 0.21)
})

test('parallel finger drags turn and never zoom', () => {
  const gesture = createTwoFingerGesture()
  gesture.start(left(0), right(100))
  assert.equal(gesture.move(left(20), right(120), 390).zoom, 0)
  assert.equal(gesture.move(left(30), right(135), 390).zoom, 0)
})
test('pinch can reverse at the door without accidentally entering', () => {
  const input = createOrbitInput()
  input.reset(0.5)
  assert.equal(input.move(180, 200, true, true, true), 0)
  assert.equal(input.move(90, 200, true, false, true), 0)
  assert.equal(input.move(-60, 200, true, false, true), 0.3)
})
test('one interior pinch can reverse repeatedly at bird’s-eye without exiting', () => {
  const input = createOrbitInput()
  input.reset(0.5)
  for (let pass = 0; pass < 2; pass++) {
    assert.equal(input.move(-120, 200, false, pass === 0, true), 1)
    assert.equal(input.move(-90, 200, false, false, true), 1)
    assert.equal(input.move(100, 200, false, false, true), 0.5)
  }
})
test('a deliberate pinch exits the booth once and consumes the remaining motion', () => {
  const input = createOrbitInput()
  input.reset(0.5)
  input.turn(0.4)
  assert.equal(input.move(-100, 200, false, true, true, 0), 1)
  assert.ok(Math.abs(input.yaw - 0.4) < 0.001)
  assert.equal(input.move(-30, 200, false, true, true, 500), 1)
  assert.equal(input.move(-40, 200, false, false, true, 550), 'exit')
  input.reset(0)
  assert.equal(input.move(-30, 200, true, false, true), 0)
})

test('twist, combined motion and pinch reversal share one touch sequence', () => {
  const gesture = createTwoFingerGesture()
  gesture.start(left(0), right(100))
  const sample = (radius, angle) =>
    gesture.move(
      left(0),
      right(radius * Math.cos(angle), radius * Math.sin(angle)),
      390,
    )
  assert.equal(sample(100, 0.3).zoom, 0)
  const combined = sample(150, 0.6)
  assert.ok(combined.fresh && combined.zoom > 0 && combined.turn > 0)
  const reverse = sample(80, 0.4)
  assert.ok(!reverse.fresh && reverse.zoom < 0 && reverse.turn < 0)
  assert.ok(sample(80, 0.8).turn > 0)
})

test('pinching preserves manual heading and allows rotation at both limits', () => {
  const input = createOrbitInput(0.7)
  input.reset(0.5)
  input.turn(1)
  for (const limit of [0, 1]) {
    const delta = limit ? -300 : 300
    assert.equal(input.move(delta, 200, true, limit === 0, true), limit)
    const heading = () => input.yaw + limit * 0.7
    assert.ok(Math.abs(heading() - (1.35 + limit * 0.3)) < 1e-8)
    const before = heading()
    input.turn(0.3)
    assert.equal(input.move(delta, 200, true, false, true), limit)
    assert.ok(Math.abs(heading() - before - 0.3) < 1e-8)
  }
})

import { dragTilt, tiltedPolar } from '../src/orbit.ts'
test('Vertical orbit is reversible, bounded at every heading', () => {
  const tilt = dragTilt(0, 100, 800)
  assert.equal(dragTilt(tilt, -100, 800), 0)
  assert.equal(tiltedPolar(1.1, 0), 1.1)
  assert.ok(tiltedPolar(1.1, tilt) < 1.1)
  assert.ok(tiltedPolar(1.1, -tilt) > 1.1)
  assert.ok(tiltedPolar(0.68, dragTilt(0, -2000, 800)) <= 1.42)
  assert.ok(tiltedPolar(1.1, dragTilt(0, 2000, 800)) > 0.15)
})

import { tiltLimits } from '../src/orbit.ts'
test('equal opposite drags cover equal angles at the street and booth', () => {
  for (const base of [1.14676, 1.11169]) {
    const bounds = tiltLimits(base)
    const move = (dy) => tiltedPolar(base, dragTilt(0, dy, 740, bounds)) - base
    assert.ok(Math.abs(move(100) + move(-100)) < 1e-10)
    assert.ok(Math.abs(move(100) + 125 / 740) < 1e-10)
  }
})
test('a vertical limit never stores overshoot on reversal', () => {
  const bounds = tiltLimits(0.73)
  const low = dragTilt(-1, -900, 800, bounds)
  assert.equal(low, bounds.min)
  assert.ok(
    tiltedPolar(0.73, dragTilt(low, 8, 800, bounds)) < tiltedPolar(0.73, low),
  )
})
test('parallel vertical fingers tilt without yaw or pinch', () => {
  const gesture = createTwoFingerGesture()
  gesture.start(left(0), right(100))
  const step = gesture.move(left(0, 40), right(100, 40), 390)
  assert.ok(step.turn === 0)
  assert.equal(step.tilt, 40)
  assert.equal(step.zoom, 0)
})

import { planBlend, zoomTilt } from '../src/orbit.ts'

test('the plan allows immediate tilt and a reversible return to overhead', () => {
  const base = 1.08 * (1 - planBlend(1))
  const bounds = tiltLimits(base, 0)
  const down = dragTilt(0, -100, 800, bounds)
  assert.equal(tiltedPolar(base, down, bounds), 0.15625)
  assert.equal(zoomTilt(down, 1, 1), down)
  assert.equal(tiltedPolar(base, dragTilt(down, 100, 800, bounds), bounds), 0)
})

test('zooming out settles into the plan independently of event count', () => {
  const halfway = zoomTilt(-0.2, 0.5, 0.9)
  assert.ok(Math.abs(halfway + 0.1) < 1e-10)
  assert.equal(zoomTilt(halfway, 0.9, 1), 0)
  assert.equal(zoomTilt(-0.2, 0.5, 1), 0)
  assert.equal(zoomTilt(-0.2, 1, 0.9), -0.2)
})

test('a continuous pinch can push past the pause or immediately reverse', () => {
  const input = createOrbitInput()
  const pinch = (pixels, time) =>
    input.move(pixels, 200, false, false, true, time)
  assert.equal(pinch(-210, 0), 1)
  assert.equal(pinch(-100, 400), 1)
  assert.equal(pinch(-50, 475), 1)
  assert.equal(pinch(50, 480), 0.75)
  assert.equal(pinch(-50, 500), 1)
  assert.equal(pinch(-40, 1000), 1)
  assert.equal(pinch(-30, 1050), 'exit')
})
