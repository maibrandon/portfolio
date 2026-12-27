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
