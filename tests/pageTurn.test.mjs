import assert from 'node:assert/strict'
import test from 'node:test'
import { requestTurn, finishTurn, resting } from '../src/pageTurn.ts'

for (const step of [1, 2]) {
  const next = (state, direction = 1) =>
    requestTurn(state, direction, step, 4, false)
  test('Reversals keep the same moving sheet at step ' + step, () => {
    const forward = next(resting(0))
    const backward = next(forward, -1)
    assert.equal(backward.hinge, forward.hinge)
    assert.deepEqual(finishTurn(backward, step), resting(0))
    assert.deepEqual(next(backward), forward)
  })
  test('Stops at book boundaries at step ' + step, () => {
    const start = resting(0)
    assert.equal(next(start, -1), start)
    const end = resting(4 - step)
    assert.equal(next(end), end)
    assert.deepEqual(requestTurn(start, 1, step, 4, true), resting(step))
  })
}
test('Rapid portrait turns finish one page at a time', () => {
  let state = resting(0)
  for (let i = 0; i < 8; i++) state = requestTurn(state, 1, 1, 4, false)
  assert.deepEqual(state, { hinge: 0, page: 1, goal: 3 })
  state = finishTurn(state, 1)
  assert.deepEqual(state, { hinge: 1, page: 2, goal: 3 })
  assert.deepEqual(finishTurn(finishTurn(state, 1), 1), resting(3))
})
