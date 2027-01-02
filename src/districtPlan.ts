// Curb cuts align with the 1.29-unit pavers along Dundas.
export const roadWidth = 6 * 1.29
export const sideRoads = [-20 * 1.29, 20 * 1.29]
export const northRoad = -24

export const gardens = { x: 0, z: -14.8, width: 41, depth: 10.2 }
export const park = { x: 0, z: 27, width: 41, depth: 13 }

export const buildings: [
  number,
  number,
  number,
  number,
  number,
  'glass' | 'brick' | 'bay',
][] = [
  // x, z, street frontage, depth, storeys, style
  [-36, -0.5, 7.8, 9, 3, 'bay'],
  [-44, -1, 7.5, 10, 3, 'bay'],
  [-53, -3, 9, 13, 6, 'glass'],
  [-40, -14, 15, 9, 5, 'glass'],
  [35, -1, 6, 10, 3, 'bay'],
  [42, -1, 7, 10, 2, 'brick'],
  [51, -3, 10, 13, 5, 'glass'],
  [39, -14, 14, 10, 4, 'brick'],
  [53, -15, 10, 8, 7, 'glass'],
  [-42, -36, 17, 13, 8, 'glass'],
  [-15, -35, 11, 10, 5, 'brick'],
  [0, -38, 15, 16, 9, 'glass'],
  [15, -36, 12, 12, 4, 'brick'],
  [40, -38, 16, 16, 8, 'glass'],
  [-39, 28, 14, 11, 4, 'brick'],
  [38, 28, 12, 10, 3, 'brick'],
  [-15, 47, 12, 9, 2, 'brick'],
  [0, 48, 16, 10, 2, 'brick'],
  [15, 47, 12, 9, 2, 'brick'],
]
for (let i = 0; i < 5; i++)
  buildings.push([-16 + i * 7.65, -54 + (i % 2), 7.2, 10, 3, 'bay'])

export const promenade = {
  z: -7,
  length: 2 * sideRoads[1] - roadWidth,
  width: 5.4,
  posts: [-20, -13, -6, 1, 8, 15, 20],
  trees: [
    [-17, 1.85, 1.06],
    [-11, -1.86, 0.84],
    [-7.92, 1.87, 0.88],
    [0.04, -1.89, 0.79],
    [6.6, 1.84, 0.86],
    [12.56, -1.9, 0.89],
    [17.94, 1.81, 1.04],
  ],
  benches: [
    [-14.6, -1],
    [-10.64, 1],
    [-3.51, 1],
    [3.96, -1],
    [9.85, 1],
    [17.61, -1],
  ],
} as const

export const pubDoor = [1.41, 0, 3.15] as const

// Sidewalk groups face slightly toward one another. Keep the pub door clear.
export const friends = {
  Barney: { x: -1.86, z: 5.74, turn: 0.54, size: 1.13 },
  Ted: { x: -0.37, z: 5.85, turn: -0.51, size: 1.08 },
} as const

export const neighbours = [
  {
    x: 6.95,
    z: 7.34,
    turn: -0.65,
    size: 0.86,
    coat: '#d08a33',
    scarf: '#853543',
    skin: '#d38e60',
    pose: 'gift',
  },
  {
    x: 9.71,
    z: 5.62,
    turn: 0.86,
    size: 0.88,
    coat: '#8c3e52',
    scarf: '#deb279',
    skin: '#744332',
    pose: 'cup',
  },
  {
    x: 10.81,
    z: 5.5,
    turn: -0.64,
    size: 1.01,
    coat: '#426581',
    scarf: '#f4e3c9',
    skin: '#f6bc92',
    pose: 'cup',
  },
  {
    x: -13.4,
    z: 5.34,
    turn: 1,
    size: 0.92,
    coat: '#a84535',
    scarf: '#d0ded1',
    skin: '#ca8766',
    pose: 'gift',
  },
] as const

// Paths are relative to the centre of the pub entrance, facing the sidewalk.
export const pubGuests = [
  {
    coat: '#41638c',
    scarf: '#ffcd77',
    skin: '#b87952',
    size: 0.93,
    offset: 0,
    stop: 3.4,
  },
  {
    coat: '#80975a',
    scarf: '#f8dbbf',
    skin: '#f5c298',
    size: 0.85,
    offset: 1.3,
    stop: 2.1,
  },
] as const

export const parkLights = {
  columns: [-15, -7, -0.6, 3.6, 10.8, 16],
  rows: [23.9, 29.6],
  firs: [
    [-5.1, 26.6, 1.42],
    [6.5, 26.4, 1.24],
  ],
} as const

export const lampSites: [number, number][] = [
  ...[-19.5, -12, 8, 19.5].map((x): [number, number] => [x, 19]),
  ...[-43, -33, -15, 14, 34, 44].map((x): [number, number] => [x, 7.4]),
  ...[-18, -9, 0, 9, 18].map((x): [number, number] => [x, -28.7]),
]
for (const sign of [-1, 1]) {
  for (const z of [-17, -6, 4, 22, 32]) lampSites.push([sign * 30.45, z])
}

export const walkers = [
  {
    center: -10,
    lane: 1,
    phase: 3,
    coat: '#b22d36',
    scarf: '#fff2c8',
    skin: '#d58a58',
  },
  {
    center: -10,
    lane: -1,
    phase: 3,
    coat: '#428699',
    scarf: '#ffd367',
    skin: '#f6bd91',
  },
  {
    center: 10,
    lane: 1,
    phase: 10,
    coat: '#c47929',
    scarf: '#9f283b',
    skin: '#8f5036',
  },
  {
    center: 10,
    lane: -1,
    phase: 10,
    coat: '#884778',
    scarf: '#ffedc9',
    skin: '#ecb184',
  },
  ...[1, -1].map((lane) => ({
    center: 0,
    lane,
    z: 17.9 + lane * 0.52,
    phase: 3.9,
    coat: lane === 1 ? '#307678' : '#b44535',
    scarf: lane === 1 ? '#ffc551' : '#ffe2c7',
    skin: lane === 1 ? '#e8a678' : '#995738',
  })),
  {
    center: -7.6,
    lane: 1,
    z: 6.24,
    phase: 1.2,
    shop: true,
    coat: '#325d85',
    scarf: '#ffe9b8',
    skin: '#ac663e',
  },
  {
    center: 12,
    lane: -1,
    z: 6.65,
    phase: 4.9,
    shop: true,
    coat: '#6b4769',
    scarf: '#ef9255',
    skin: '#efbe98',
  },
] as const

// Seats face along the Z axis toward the adjacent path.
export const gardenBenchXs = [-14, 3, 14]
export const parkBenchXs = [-10, -4, 6, 17]
export const seats = [
  ...promenade.benches.map(([x, side]) => ({
    x,
    z: promenade.z + side * 1.92,
    y: 0.675,
    facing: -side,
    width: 2.56,
  })),
  ...gardenBenchXs.map((x) => ({
    x,
    z: -12.15,
    y: 0.6,
    facing: 1,
    width: 2.34,
  })),
  ...parkBenchXs.map((x) => ({ x, z: 22.93, y: 0.595, facing: -1, width: 3 })),
]

const back = gardens.z - gardens.depth / 2
const front = park.z + park.depth / 2

// Project the roof down the camera rays onto the ground. The area hidden
// by the building is its footprint swept to that projected position.
export function buildingOpacity(
  matrix: readonly number[],
  lot: readonly [number, number, number, number, number],
) {
  const [x, z, width, depth, height] = lot
  const scale = height / Math.max(matrix[9], 0.001)
  const dx = (matrix[8] * scale) / 2
  const dz = (matrix[10] * scale) / 2
  const offsetZ = z - (front + back) / 2
  const halfX = (width + Math.max(park.width, gardens.width)) / 2
  const halfZ = (depth + front - back) / 2

  // Test both ground axes and the axis perpendicular to the sweep.
  // Ease through the first two units of overlap at the block's edge.
  const overlap = Math.min(
    halfX + Math.abs(dx) - Math.abs(x - dx),
    halfZ + Math.abs(dz) - Math.abs(offsetZ - dz),
    halfX * Math.abs(matrix[0]) +
      halfZ * Math.abs(matrix[2]) -
      Math.abs(x * matrix[0] + offsetZ * matrix[2]),
  )
  const t = Math.max(0, Math.min(1, overlap / 2))
  return 1 - t * t * (3 - 2 * t)
}

// Background pedestrians keep every visible street busy: both side streets
// (inner and outer sidewalks, north and south of Dundas), the north street,
// and the far Dundas sidewalks beyond the pub block. Segments stop short of
// intersections so nobody walks through traffic; they turn at the ends.
// axis 'x' walks along X at fixed Z; axis 'z' walks along Z at fixed X.
const backgroundSegments: ['x' | 'z', number, number, number, number][] = [
  // Side streets, inner sidewalks between the north street and Dundas.
  ['z', -21.3, -19, 6, 2],
  ['z', 21.3, -19, 6, 2],
  // Side streets, outer sidewalks on the same stretch.
  ['z', -30.2, -18, 5, 1],
  ['z', 30.2, -18, 5, 1],
  // Side streets south of Dundas, beside the park.
  ['z', -21.3, 19, 38, 1],
  ['z', 21.3, 19, 38, 1],
  ['z', -30.2, 19, 36, 1],
  ['z', 30.2, 19, 36, 1],
  // Side streets north of the north street.
  ['z', -30.2, -41, -29.5, 1],
  ['z', 30.2, -41, -29.5, 1],
  // North street: south sidewalk beyond the gardens, north sidewalk across.
  ['x', -19.3, -44, -32, 2],
  ['x', -19.3, 32, 44, 2],
  ['x', -28.7, -18, 18, 1],
  ['x', -28.7, -44, -32, 1],
  ['x', -28.7, 32, 44, 1],
  // Far Dundas sidewalks, beyond the side streets.
  ['x', 6.4, -48, -32, 1],
  ['x', 6.4, 32, 48, 1],
  ['x', 18.4, -48, -32, 1],
  ['x', 18.4, 32, 48, 1],
]
const backgroundCoats = [
  '#b22d36',
  '#428699',
  '#c47929',
  '#884778',
  '#307678',
  '#325d85',
  '#6b4769',
  '#a84535',
  '#426581',
  '#80975a',
]
const backgroundScarves = [
  '#fff2c8',
  '#ffd367',
  '#9f283b',
  '#ffedc9',
  '#ffc551',
  '#ffe9b8',
  '#ef9255',
  '#d0ded1',
  '#f4e3c9',
  '#f8dbbf',
]
const backgroundSkins = [
  '#d58a58',
  '#f6bd91',
  '#8f5036',
  '#ecb184',
  '#e8a678',
  '#ac663e',
  '#efbe98',
  '#ca8766',
  '#f6bc92',
  '#f5c298',
]
export const backgroundWalkers = backgroundSegments.flatMap(
  ([axis, fixed, from, to, count], segment) =>
    Array.from({ length: count }, (_, i) => {
      const index = segment * 2 + i
      const length = to - from
      return {
        axis,
        // Offset each walker slightly from the segment centre line so
        // neighbours pass on their own side of the sidewalk.
        fixed: fixed + (i % 2 ? 0.42 : -0.42),
        from,
        to,
        phase: ((i + 0.5) / count) * 2 * length + segment * 3.7,
        speed: 1.25 + ((index * 37) % 5) * 0.11,
        size: 0.86 + ((index * 29) % 4) * 0.04,
        coat: backgroundCoats[index % backgroundCoats.length],
        scarf: backgroundScarves[index % backgroundScarves.length],
        skin: backgroundSkins[index % backgroundSkins.length],
      }
    }),
)
