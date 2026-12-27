import { test } from 'node:test'
import assert from 'node:assert/strict'
import { services, vehicleX } from '../src/transit.ts'

test('the 505 crosses the pub every 40 seconds and traffic keeps right', () => {
  const tram = services.find((s) => s.kind === 'tram')
  assert.equal(tram.period, 40)
  for (const service of services) {
    const t = service.crossing
    assert.equal(Math.abs(vehicleX(service, t)), 0)
    assert.equal(vehicleX(service, t + service.period), vehicleX(service, t))
    const dx = vehicleX(service, t + 1) - vehicleX(service, t)
    assert.equal(dx, service.lane === 'west' ? -service.speed : service.speed)
  }
})

test('same-lane vehicles stay separated through two complete loops', () => {
  for (let tick = 0; tick <= 4800; tick++) {
    for (const [i, a] of services.entries()) {
      for (const b of services.slice(i + 1)) {
        if (a.lane !== b.lane) continue
        const gap = Math.abs(vehicleX(a, tick / 60) - vehicleX(b, tick / 60))
        assert.ok(gap > 11)
      }
    }
  }
})
