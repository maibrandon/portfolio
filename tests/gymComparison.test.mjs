import assert from 'node:assert/strict'
import test from 'node:test'
import { compareGyms, gymHours, quieterTime } from '../src/gymHours.ts'

test('every afternoon slider stop has a PM label and two valid percentages', () => {
  assert.equal(gymHours.length, 7)
  gymHours.forEach(({ time, mac, rac }, index) => {
    assert.equal(time, index + 3 + ' PM')
    for (const value of [mac, rac])
      assert.ok(Number.isFinite(value) && value >= 0 && value <= 100)
  })
})

test('recommendations follow the quieter gym and allow ties', () => {
  const pick = (mac, rac) => compareGyms({ mac, rac })
  assert.equal(pick(0, 35), 'I’d pick the MAC gym')
  assert.equal(pick(76, 22), 'I’d pick the RAC gym')
  assert.equal(pick(25, 25), 'Either gym works')
})

test('suggest only a quieter hour within three hours at the chosen gym', () => {
  assert.equal(quieterTime(0), null)
  assert.equal(quieterTime(1), null)
  assert.equal(quieterTime(2), '8 PM')
  assert.equal(quieterTime(3), '9 PM')
})

test('handle ties and stop at the final available forecast', () => {
  assert.equal(quieterTime(4), '10 PM')
  assert.equal(quieterTime(5), '10 PM')
  assert.equal(quieterTime(6), '10 PM')
})
