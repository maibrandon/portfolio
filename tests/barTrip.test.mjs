import test from 'node:test'
import assert from 'node:assert/strict'
import {
  barTrip,
  doorway,
  chairOffset,
  orderQueue,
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
        assert.equal(pose.clear, 0)
      }
      const order = sample(arrival + 1)
      assert.ok(Math.hypot(order.x - service.x, order.z - service.z) < 0.001)
      for (let time = 0; time < duration; time += 0.03) {
        const { x, z, clear, stand } = sample(time)
        if (stand < 1) continue
        assert.ok(Math.hypot(x, z - 2.65) > 2.45)
        for (const [tx, tz] of tables)
          assert.ok(Math.hypot(x - tx, z - tz) > 2.4)
        for (const other of people) {
          if (other === p) continue
          const [dx, dz] = chairOffset(other, p)
          assert.ok(
            Math.hypot(x - other.x - dx * clear, z - other.z - dz * clear) >
              1.38,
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
