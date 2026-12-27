export type Place = { x: number; z: number }
export type Zone = 'shops' | 'promenade' | 'park'

// X follows Dundas. Z increases from the holiday lights toward the south park.
const zones = {
  shops: { min: 4.6, max: 8.6, radius: 5 },
  promenade: { min: -9.7, max: -4.3, radius: 6 },
  park: { min: 18, max: 33.5, radius: 7 },
}
const edge = 20.7
const clamp = (n: number, low: number, high: number) =>
  Math.max(low, Math.min(high, n))
export function returnRoute(zone: Zone, home: Place, drop: Place) {
  const { min, max, radius } = zones[zone]
  const far =
    drop.z < min ||
    drop.z > max ||
    Math.hypot(drop.x - home.x, drop.z - home.z) > radius
  const x = clamp(drop.x, -edge, edge)
  let z = clamp(drop.z, -9, 32)
  // Snap roofs to the nearest pavement and the road to a curb.
  if (z > -5 && z < 4.8) z = z < 0 ? -5 : 4.8
  if (z > 8 && z < 18.8) z = z < 13.4 ? 8 : 18.8
  const points: Place[] = [{ x, z }]
  if (z < 0 !== home.z < 0) {
    // Route around the nearer end of the continuous shopfront.
    const side = (home.x + x < 0 ? -1 : 1) * edge
    points.push(
      { x: side, z: z < 0 ? -7 : 5.8 },
      { x: side, z: home.z < 0 ? -7 : 5.8 },
    )
  }
  points.push(home)
  const distance = points
    .slice(1)
    .reduce(
      (sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.z - points[i].z),
      0,
    )
  return { points, far, speed: far ? Math.max(6, distance / 4) : 1.6 }
}
