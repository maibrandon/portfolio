// The pub is on the north side of Dundas. Westbound traffic uses the near track.
export const tracks = { west: 10.45, east: 15.15 }
export const wireHeight = 5.25
export const railGauge = 1.5
export const sidewalks = [7.45, 18.15]
export const spans = [-42, -24, -9, 9, 24, 42]

export const services = [
  { kind: 'tram', lane: 'west', speed: 6, period: 40, crossing: 7 },
  {
    kind: 'car',
    lane: 'west',
    speed: 8,
    period: 40,
    crossing: 27,
    color: '#447377',
  },
  {
    kind: 'car',
    lane: 'east',
    speed: 8.5,
    period: 40,
    crossing: 2,
    color: '#e4ac46',
  },
  {
    kind: 'car',
    lane: 'east',
    speed: 7.5,
    period: 40,
    crossing: 18,
    color: '#b8bec6',
  },
] as const

export function vehicleX(service: (typeof services)[number], seconds: number) {
  const { period, crossing, speed, lane } = service
  const elapsed = ((seconds - crossing + period * 1.5) % period) - period / 2
  return elapsed * speed * (lane === 'west' ? -1 : 1)
}
