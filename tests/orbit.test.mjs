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
  assert.equal(input.move(-5, 1024, false, true), 0)
  assert.equal(input.move(-60, 1024, false, false), 'exit')
  assert.equal(input.move(-120, 1024, true, false), 0)
})

import { dragAngle, dragAxis, nearestAngle } from '../src/orbit.ts'

test('a half turn shows the rear and a reversed drag returns to the starting angle', () => {
  const rear = dragAngle(-600, 1200)
  assert.equal(rear, Math.PI)
  assert.equal(rear + dragAngle(600, 1200), 0)
  assert.equal(dragAngle(-800, 2560), Math.PI)
})
test('small pointer jitter stays a click and vertical swipes retain zoom', () => {
  assert.equal(dragAxis(2, 2, false), null)
  assert.equal(dragAxis(20, 3, true), 'turn')
  assert.equal(dragAxis(2, 20, true), 'zoom')
  assert.equal(dragAxis(20, 3, false), 'turn')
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

import { createPinch } from '../src/orbit.ts'

test('pinch ignores jitter, reverses proportionally and stops after release', () => {
  const gesture = createPinch()
  gesture.start(100)
  assert.equal(gesture.move(103), undefined)
  const out = gesture.move(70)
  const back = gesture.move(100)
  assert.equal(out.fresh, true)
  assert.equal(back.fresh, false)
  assert.ok(Math.abs(out.delta + back.delta) < 1e-8)
  gesture.end()
  assert.equal(gesture.move(150), undefined)
})
test('pinch can reverse at the door without accidentally entering', () => {
  const input = createOrbitInput()
  input.reset(0.5)
  assert.equal(input.move(180, 200, true, true, true), 0)
  assert.equal(input.move(90, 200, true, false, true), 0)
  assert.equal(input.move(-60, 200, true, false, true), 0.3)
})
test('a deliberate pinch exits the booth once and consumes the remaining motion', () => {
  const input = createOrbitInput()
  assert.equal(input.move(-30, 200, false, true, true), 0)
  assert.equal(input.move(-40, 200, false, false, true), 'exit')
  assert.equal(input.move(-30, 200, true, false, true), 0)
})
