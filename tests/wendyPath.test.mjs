import test from 'node:test'
import assert from 'node:assert/strict'
import { servicePose } from '../src/wendyPath.ts'
import { service, tables, chairRadius } from '../src/roomPlan.ts'
import { barTrip, orderQueue, round } from '../src/barTrip.ts'
import { people } from '../src/world.ts'

test('order, delivery, clearing and return keep each glass in place', () => {
  assert.equal(servicePose(10.5).writing, 1)
  assert.equal(servicePose(34).sips[0].level, 1)
  assert.equal(servicePose(45).tray.y, 1.95)
  assert.deepEqual(servicePose(45).tray, servicePose(67).tray)
  assert.equal(servicePose(67).sips[1].level, 0)
  assert.equal(servicePose(39).empty.y, 1.6)
  assert.equal(servicePose(59).empty.y, service.top)
  assert.deepEqual(servicePose(59).empty, servicePose(125).empty)
  assert.equal(servicePose(81).tray.y, service.top)
})
test('two rounds have continuous turns and handoffs and clear the chairs', () => {
  let last = servicePose(0)
  for (let i = 1; i <= 168 * 60; i++) {
    const p = servicePose(i / 60)
    for (const [a, b] of [
      [p, last],
      [p.empty, last.empty],
      [p.tray, last.tray],
    ])
      assert.ok(
        Math.hypot(a.x - b.x, a.z - b.z, (a.y ?? 0) - (b.y ?? 0)) < 0.19,
      )
    assert.ok(Math.cos(p.yaw - last.yaw) > 0.97)
    for (const [x, z] of tables)
      for (const a of [0, (2 * Math.PI) / 3, (-2 * Math.PI) / 3])
        assert.ok(
          Math.hypot(
            p.x - x - chairRadius * Math.sin(a),
            p.z - z - chairRadius * Math.cos(a),
          ) > 0.9,
        )
    last = p
  }
})
test('the service route yields to all five guests', () => {
  let t = 0
  for (const [i, name] of orderQueue.entries()) {
    const trip = barTrip(
      people.find((p) => p.name === name),
      service,
    )
    t += round(i).departure
    for (let s = 0; s < trip.duration; s += 0.05) {
      const guest = trip.sample(s),
        w = servicePose(t + s)
      assert.ok(Math.hypot(guest.x - w.x, guest.z - w.z) > 1.6, name)
    }
    t += trip.duration
  }
})

test('Carl pours under the taps and hands over before departure. Only raised glasses drain', () => {
  let last = servicePose(0)
  for (let frame = 1; frame <= 84 * 3 * 30; frame++) {
    const p = servicePose(frame / 30)
    for (const [i, sip] of p.sips.entries()) {
      const change = sip.level - last.sips[i].level
      if (change > 0) {
        assert.equal(p.walk, 1)
        assert.equal(p.pull, 1)
        assert.equal(p.underTap, 1)
        assert.equal(p.carry, 0)
      }
      if (change < 0) {
        assert.equal(p.served, 1)
        assert.equal(sip.lift, 1)
        assert.ok(sip.tilt > 0)
      }
    }
    last = p
  }
})
