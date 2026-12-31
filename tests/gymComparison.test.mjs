import assert from 'node:assert/strict'
import test from 'node:test'
import { compareGyms, gymHours, quietTimes } from '../src/gymHours.ts'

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

test('quiet times include the selected hour and the three-hour boundary', () => {
  const four = quietTimes(1)
  assert.deepEqual(four.soon, { gym: 'MAC', time: '4 PM', occupancy: 42 })
  assert.deepEqual(four.today, { gym: 'MAC', time: '10 PM', occupancy: 16 })
  assert.deepEqual(quietTimes(2).soon, {
    gym: 'MAC',
    time: '8 PM',
    occupancy: 45,
  })
  const six = quietTimes(3)
  assert.deepEqual(six.soon, { gym: 'RAC', time: '9 PM', occupancy: 33 })
  assert.deepEqual(six.today, { gym: 'RAC', time: '10 PM', occupancy: 21 })
})

test('late comparisons shorten the window and settle a current tie with future readings', () => {
  assert.equal(quietTimes(5).hours, 2)
  assert.equal(quietTimes(5).soon.gym, 'MAC')
  assert.equal(quietTimes(6).hours, 1)
  assert.deepEqual(quietTimes(6).soon, quietTimes(6).today)
})
