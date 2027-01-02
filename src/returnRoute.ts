export type Place = { x: number; z: number }
export type Zone = 'district' | 'shops' | 'promenade' | 'park'

// X follows Dundas. Z increases from the holiday lights toward the south park.
const zones = {
  shops: { min: 4.6, max: 8.6, radius: 5 },
  promenade: { min: -9.7, max: -4.3, radius: 6 },
  park: { min: 18, max: 33.5, radius: 7 },
}
const edge = 20.7
const clamp = (n: number, low: number, high: number) =>
  Math.max(low, Math.min(high, n))
export function returnRoute(
  zone: Zone,
  home: Place,
  drop: Place & { y?: number },
) {
  // Outer sidewalks extend beyond the central block. Let groundRoute
  // find obstacle detours without first pulling the walker into town.
  if (zone === 'district') {
    const distance = Math.hypot(home.x - drop.x, home.z - drop.z)
    const far = distance > 6
    return {
      points: [home],
      far,
      speed: far ? Math.max(6, distance / 4) : 1.6,
    }
  }
  const { min, max, radius } = zones[zone]
  const far =
    drop.z < min ||
    drop.z > max ||
    Math.hypot(drop.x - home.x, drop.z - home.z) > radius
  const x = clamp(drop.x, -edge, edge)
  let z = clamp(drop.z, -9, 32)
  // Pick a landing on the home side when starting on the shop roofs.
  if (z > -5 && z < 4.8) {
    const north = (drop.y ?? 0) > 5 ? home.z < 0 : z < 0
    z = north ? -5.5 : 5.4
  }
  if (z > 8 && z < 18.8) z = z < 12.8 ? 8 : 18.8
  const points: Place[] = [{ x, z }]
  const southCurb = { x: 1.45, z: 18.8 }
  const northCurb = { x: 1.45, z: 7.6 }
  const fromPark = z >= 18
  const toPark = home.z >= 18
  if (fromPark && !toPark) points.push(southCurb, northCurb)
  const fromLane = z < 0
  const toLane = home.z < 0
  if (fromLane !== toLane) {
    // Route around the nearer end of the continuous shopfront.
    const start = fromPark ? northCurb.x : x
    const end = toPark ? northCurb.x : home.x
    const side = (start + end < 0 ? -1 : 1) * edge
    points.push(
      { x: side, z: z < 0 ? -7 : 5.8 },
      { x: side, z: home.z < 0 ? -7 : 5.8 },
    )
  }
  if (!fromPark && toPark) points.push(northCurb, southCurb)
  points.push(home)
  const distance = points
    .slice(1)
    .reduce(
      (sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.z - points[i].z),
      0,
    )
  return { points, far, speed: far ? Math.max(6, distance / 4) : 1.6 }
}
