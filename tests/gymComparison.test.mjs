import assert from 'node:assert/strict'
import test from 'node:test'
import { compareGyms, gymHours, snapshotHour } from '../src/gymHours.ts'

test('sample timeline distinguishes observations from estimates', () => {
  assert.ok(gymHours.some(({ hour }) => hour === snapshotHour))
  for (const entry of gymHours) {
    const { estimate, time } = compareGyms(entry)
    assert.equal(estimate, entry.hour > snapshotHour)
    assert.equal(time, entry.hour - 12 + ' PM')
  }
})

test('recommendations change with occupancy and never treat missing readings as empty', () => {
  const pick = (mac, rac) => compareGyms({ hour: 16, mac, rac }).pick
  assert.equal(pick(0, 35), 'I’d go to the MAC')
  assert.equal(pick(76, 22), 'I’d go to the RAC')
  assert.equal(pick(25, 25), 'Either gym works')
  assert.equal(pick(35, null), 'Missing a reading')
  assert.equal(pick(null, 35), 'Missing a reading')
})
