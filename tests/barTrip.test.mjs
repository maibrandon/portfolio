import test from 'node:test'
import assert from 'node:assert/strict'
import {
  barTrip,
  doorway,
  chairOffset,
  makeRoom,
  orderQueue,
  round,
  sipDuration,
  sipPose,
  firstOrder,
} from '../src/barTrip.ts'
import { people } from '../src/world.ts'
import { service, tables } from '../src/roomPlan.ts'

test('Ted starts once at ten seconds and each guest has just one turn', () => {
  assert.equal(firstOrder, 10)
  assert.equal(orderQueue[0], 'Ted')
  assert.deepEqual([...orderQueue].sort(), people.map((p) => p.name).sort())
})
for (const p of people)
  test(
    p.name +
      ' reaches the free counter position and returns through a clear aisle',
    () => {
      const { sample, duration, arrival } = barTrip(p, service)
      for (const t of [0, duration]) {
        const pose = sample(t)
        assert.equal(pose.x, p.x)
        assert.equal(pose.z, p.z)
        assert.equal(pose.stand, 0)
        assert.equal(pose.elapsed, 0)
      }
      const order = sample(arrival + 1)
      assert.ok(Math.hypot(order.x - service.x, order.z - service.z) < 0.001)
      for (let time = 0; time < duration; time += 0.03) {
        const { x, z, elapsed, stand } = sample(time)
        if (stand < 1) continue
        assert.ok(Math.hypot(x, z - 2.65) > 2.45)
        for (const [tx, tz] of tables)
          assert.ok(Math.hypot(x - tx, z - tz) > 2.4)
        for (const other of people) {
          if (other === p) continue
          assert.deepEqual(chairOffset(other, p), [0, 0])
          const helper = makeRoom(other, p, elapsed)
          assert.ok(
            Math.hypot(x - other.x, z - other.z) > 1.2,
            other.name + ' chair ' + time,
          )
          assert.ok(
            Math.hypot(x - helper.x, z - helper.z) > 1.38,
            other.name + ' ' + time,
          )
        }
      }
    },
  )

test('Only Ted pauses to look back toward the door, breaks eye contact and continues to Carl', () => {
  for (const person of people) {
    const trip = barTrip(person, service)
    const frame = trip.sample(trip.meet + 1)
    if (person.name !== 'Ted') {
      assert.equal(frame.look, 0)
      continue
    }
    assert.equal(frame.look, 1)
    const later = trip.sample(trip.meet + 2.95)
    assert.equal(later.look, 1)
    assert.equal(later.x, frame.x)
    assert.equal(later.z, frame.z)
    assert.equal(
      frame.tracyYaw,
      Math.atan2(frame.x - doorway.x, frame.z - doorway.z),
    )
    assert.ok(
      Math.abs(Math.cos(frame.angle + frame.tedYaw - frame.tracyYaw) + 1) <
        1e-6,
    )
    assert.equal(Math.abs(frame.swing), 0)
    assert.ok(trip.sample(trip.meet + 3.5).shy > 0.5)
    assert.equal(trip.sample(trip.arrival).look, 0)
  }
})

test('Barney stands and clears Robin’s path both ways without shifting his chair', () => {
  const robin = people.find((p) => p.name === 'Robin')
  const barney = people.find((p) => p.name === 'Barney')
  const trip = barTrip(robin, service)
  for (const t of [1.6, trip.duration - 1.6]) {
    const pose = makeRoom(barney, robin, trip.sample(t).elapsed)
    assert.equal(pose.stand, 1)
    assert.ok(pose.z > barney.z + 1.4)
    assert.deepEqual(chairOffset(barney, robin), [0, 0])
  }
  assert.equal(
    makeRoom(barney, robin, trip.sample(trip.duration).elapsed).stand,
    0,
  )
})

test('Sips drain one glass at a time per guest and only an empty glass sends its owner to Carl', () => {
  const levels = new Map()
  for (const [index, guest] of orderQueue.entries()) {
    const { sips, departure } = round(index)
    for (const { name, first, remaining, portions, start } of sips) {
      assert.equal(first, !levels.has(name))
      const sample = (t) => sipPose(t, remaining, portions)
      const before = sample(0),
        during = sample(1.4),
        after = sample(sipDuration)
      if (!first) assert.equal(before.level, levels.get(name))
      assert.ok(
        before.level <= 1 &&
          before.level > during.level &&
          during.level > after.level &&
          after.level >= 0,
      )
      assert.equal(before.lift, 0)
      assert.equal(during.lift, 1)
      assert.equal(after.lift, 0)
      assert.equal(after.level === 0, name === guest)
      assert.ok(start >= 0 && start + sipDuration < departure)
      levels.set(name, after.level)
    }
    assert.equal(levels.get(guest), 0)
    levels.set(guest, 1)
  }
  assert.deepEqual(
    [...levels.values()],
    orderQueue.map(() => 1),
  )
})
