import assert from 'node:assert/strict'
import test from 'node:test'
import { viewerGaze } from '../src/viewerGaze.ts'

test('gaze follows the cursor after a complete spin', () => {
  const yaw = 2 * Math.PI - 0.19
  const left = viewerGaze(-0.1, -0.2, yaw, 0.52)
  const right = viewerGaze(0.7, 0.3, yaw, -0.36)
  assert(left.x < 0 && right.x > 0)
  assert(Math.sin(yaw + left.y) < 0 && Math.sin(yaw + right.y) > 0)
  assert(right.y <= 0.78 && right.x <= 0.28)
})

test('manual rotation away from the viewer restores the original pose', () => {
  for (const rest of [-0.36, 0.52, 0.105]) {
    assert.deepEqual(viewerGaze(0.8, 0.4, Math.PI, rest), { x: 0, y: rest })
  }
})
