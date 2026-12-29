import test from 'node:test'
import assert from 'node:assert/strict'
import {
  barTrip,
  doorway,
  chairOffset,
  makeRoom,
  seatFacing,
  seatTransfer,
  orderQueue,
  round,
  regularDrinks,
  regularSip,
  regularSipDuration,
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
          const helper = makeRoom(other, p, elapsed, 1.57)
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
    const pose = makeRoom(barney, robin, trip.sample(t).elapsed, 1.57)
    assert.equal(pose.stand, 1)
    assert.ok(pose.z > barney.z + 1.4)
    assert.deepEqual(chairOffset(barney, robin), [0, 0])
  }
  assert.equal(
    makeRoom(barney, robin, trip.sample(trip.duration).elapsed, 1.57).stand,
    0,
  )
})

test('Sips drain one glass at a time per guest and only an empty glass sends its owner to Carl', () => {
  const levels = new Map()
  const initial = { Ted: 2, Robin: 3, Barney: 4, Lily: 5, Marshall: 4 }
  for (const [index, guest] of orderQueue.entries()) {
    const { sips, departure } = round(index)
    const lastEnd = new Map()
    for (const { name, first, remaining, start } of sips) {
      assert.ok(start >= (lastEnd.get(name) ?? 0))
      lastEnd.set(name, start + sipDuration)
      assert.equal(first, !levels.has(name))
      const sample = (t) => sipPose(t, remaining)
      const before = sample(0),
        during = sample(sipDuration / 2),
        after = sample(sipDuration)
      assert.equal(before.level, first ? initial[name] / 5 : levels.get(name))
      assert.ok(Math.abs(before.level - after.level - 0.2) < 1e-9)
      assert.equal(after.level, (remaining - 1) / 5)
      assert.ok(
        before.level <= 1 &&
          before.level > during.level &&
          during.level > after.level &&
          after.level >= 0,
      )
      assert.equal(before.lift, 0)
      assert.equal(during.lift, 1)
      assert.equal(after.lift, 0)
      if (after.level === 0) {
        assert.equal(name, guest)
        assert.equal(start + sipDuration, departure - 1)
      }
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

test('Background patrons start staggered and drink in tenths at a slower pace', () => {
  assert.equal(regularDrinks.length, 6)
  assert.deepEqual(
    [...new Set(regularDrinks.map((p) => p.tenths))].sort((a, b) => a - b),
    [8, 9, 10],
  )
  assert.equal(new Set(regularDrinks.map((p) => p.first)).size, 6)
  assert.ok(regularSipDuration > sipDuration)
  for (const { tenths, interval } of regularDrinks) {
    assert.ok(interval > regularSipDuration)
    for (let remaining = tenths; remaining > 0; remaining--) {
      const start = regularSip(0, remaining),
        finish = regularSip(regularSipDuration, remaining)
      assert.equal(start.level, remaining / 10)
      assert.equal(finish.level, (remaining - 1) / 10)
      assert.equal(start.lift, 0)
      assert.equal(finish.lift, 0)
    }
  }
})

test('Ted starts with two fifths and rests between his two sips', () => {
  const { sips, departure } = round(0)
  const ted = sips.filter((sip) => sip.name === 'Ted')
  assert.deepEqual(
    ted.map((sip) => sip.remaining),
    [2, 1],
  )
  assert.equal(ted[1].start - ted[0].start, 6.3)
  assert.equal(departure, 10)
})

test('Both shins clear the fixed seat through the pivot, rise and return', () => {
  for (const [helper, guest] of [
    ['Barney', 'Robin'],
    ['Barney', 'Marshall'],
    ['Ted', 'Lily'],
    ['Robin', 'Marshall'],
  ]) {
    const p = people.find((person) => person.name === helper)
    const active = people.find((person) => person.name === guest)
    const facing = seatFacing(p)
    const trip = barTrip(active, service)
    for (let time = 0; time < trip.duration; time += 1 / 60) {
      const pose = makeRoom(p, active, trip.sample(time).elapsed, 1.57)
      if (pose.stand > 0)
        assert.ok(Math.hypot(pose.x - p.x, pose.z - p.z) > 0.715)
      const yaw = pose.angle + pose.legYaw
      for (const side of [-1, 1]) {
        const x =
          pose.x -
          p.x +
          1.57 * (Math.sin(yaw) * pose.legReach + side * 0.143 * Math.cos(yaw))
        const z =
          pose.z -
          p.z +
          1.57 * (Math.cos(yaw) * pose.legReach - side * 0.143 * Math.sin(yaw))
        // Transform each shin into the chair's local frame and measure to its box.
        const dx =
          Math.abs(x * Math.cos(facing) - z * Math.sin(facing)) - 1.43 / 2
        const dz =
          Math.abs(x * Math.sin(facing) + z * Math.cos(facing)) - 1.35 / 2
        assert.ok(
          Math.hypot(Math.max(0, dx), Math.max(0, dz)) > 0.124 * 1.57,
          helper + ' at ' + time,
        )
      }
    }
  }
})

test('Coats and cuffs clear the seat when guests stand or step aside', () => {
  for (const active of people) {
    const trip = barTrip(active, service)
    for (let t = 0; t < trip.duration; t += 1 / 60) {
      const frame = trip.sample(t)
      if (frame.elapsed > 4.5) continue
      for (const p of people) {
        const size =
          p.name === 'Marshall' ? 1.72 : p.name === 'Lily' ? 1.48 : 1.57
        const [dx, dz] = chairOffset(p, active)
        const pose =
          p === active ? frame : makeRoom(p, active, frame.elapsed, size)
        if (pose.stand < 0.3) continue
        const move =
          p === active ? seatTransfer(p, size, frame) : { dx: 0, dz: 0 }
        const x = pose.x - p.x + move.dx - dx * frame.slide
        const z = pose.z - p.z + move.dz - dz * frame.slide
        const facing = seatFacing(p)
        function distance(x, z) {
          return Math.hypot(
            Math.max(
              0,
              Math.abs(x * Math.cos(facing) - z * Math.sin(facing)) - 0.715,
            ),
            Math.max(
              0,
              Math.abs(x * Math.sin(facing) + z * Math.cos(facing)) - 0.675,
            ),
          )
        }
        const label = p.name + ' during ' + active.name + ' at ' + t
        assert.ok(distance(x, z) > 0.335 * size, label + ' coat')
        for (const side of [-1, 1]) {
          const wrist = side * 0.38 * size
          assert.ok(
            distance(
              x + wrist * Math.cos(pose.angle),
              z - wrist * Math.sin(pose.angle),
            ) >
              0.12 * size,
            label + ' cuff',
          )
        }
      }
    }
  }
})

test('shoes stay planted during weight transfer in both directions', () => {
  for (const p of people) {
    const { sample, duration } = barTrip(p, service)
    const scale = p.name === 'Marshall' ? 1.72 : p.name === 'Lily' ? 1.48 : 1.57
    for (const t of [0.5, 0.6, 0.7, 0.8]) {
      for (const time of [t, duration - t]) {
        const frame = sample(time)
        const { dx, dz, reach, lower } = seatTransfer(p, scale, frame)
        assert.ok(Math.abs(dx + Math.sin(seatFacing(p)) * reach * scale) < 1e-6)
        assert.ok(Math.abs(dz + Math.cos(seatFacing(p)) * reach * scale) < 1e-6)
        const y = 1.09 + (0.4 * scale - 1.05) * frame.stand
        assert.ok(
          Math.abs(y - (0.4 + lower) * scale - (0.08 - 0.04 * frame.stand)) <
            1e-6,
        )
      }
    }
  }
})
