import test from 'node:test'
import assert from 'node:assert/strict'
import { barTrip, chairOffset, orderQueue, firstOrder } from '../src/barTrip.ts'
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
