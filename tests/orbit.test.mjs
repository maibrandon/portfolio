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
