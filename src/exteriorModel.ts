import { blockBatches, type Block } from './spatial.ts'
import { tracks, railGauge } from './transit.ts'
import {
  gardenBenchXs,
  parkBenchXs,
  sideRoads,
  roadWidth,
  northRoad,
  park,
  buildings,
} from './districtPlan.ts'

const stone = '#998675',
  road = '#313339',
  line = '#dbd0b6',
  charcoal = '#26262a'
function streets(items: Block[]) {
  const half = roadWidth / 2
  for (const x of sideRoads) {
    items.push([x, -0.065, 0, roadWidth, 0.03, 240, road])
    for (const sign of [-1, 1]) {
      const edge = x + sign * half
      for (const [start, end] of [
        [-120, northRoad - half],
        [northRoad + half, 7.8],
        [17.8, 120],
      ]) {
        items.push([edge, 0, (start + end) / 2, 0.24, 0.16, end - start, stone])
      }
      for (let i = 0; i < 10; i++) {
        for (const z of [12.8, northRoad])
          items.push([
            x + sign * (half + 1.6),
            -0.04,
            z + (i - 4.5) * 0.75,
            2.1,
            0.016,
            0.36,
            line,
          ])
      }
    }
    for (const z of [
      6.3,
      19.3,
      northRoad - half - 1.6,
      northRoad + half + 1.6,
    ]) {
      for (let i = 0; i < 10; i++)
        items.push([x + (i - 4.5) * 0.74, -0.032, z, 0.36, 0.017, 2, line])
    }
    for (let i = -26; i <= 26; i++) {
      const z = i * 4
      if (Math.abs(z - 12.8) > 8 && Math.abs(z - northRoad) > 7)
        items.push([x, -0.041, z, 0.083, 0.014, 1.8, '#c39e61'])
    }
  }
  items.push([0, -0.073, northRoad, 240, 0.032, roadWidth, road])
  for (let i = -30; i <= 30; i++)
    if (sideRoads.every((x) => Math.abs(x - i * 4) > 6))
      items.push([i * 4, -0.041, northRoad, 1.85, 0.015, 0.09, '#c39e61'])
  for (const sign of [-1, 1])
    items.push([
      0,
      0,
      northRoad + sign * half,
      2 * sideRoads[1] - roadWidth,
      0.14,
      0.2,
      stone,
    ])
  items.push([park.x, 0, park.z, park.width, 0.12, park.depth, '#354433'])
  for (const z of [21.5, 31]) items.push([0, 0.08, z, 42, 0.08, 1.8, stone])
  for (const x of [-13, 1.5, 14])
    items.push([x, 0.09, 27, 2.7, 0.09, 14, stone])
}

const clay = ['#97584a', '#c29669', '#a57559', '#815047', '#855043']
const architecture = buildings.map(([x, z, w, d, floors, style], id) => {
  const solid: Block[] = [],
    lit: Block[] = [],
    roofs: Block[] = []
  const glass = style === 'glass',
    bay = style === 'bay'
  const wall = glass ? '#394750' : clay[id % clay.length]
  const h = floors * 2.93
  solid.push(
    [x, h / 2, z, w, h, d, wall],
    [x, h, z, w + 0.38, 0.22, d + 0.4, glass ? '#89918d' : '#d1b594'],
  )
  if (bay) {
    roofs.push([x, h + 1.2, z, w + 0.55, 2.44, d + 0.46, '#483d3a'])
    solid.push([x - w * 0.28, h + 1, z - 2, 0.77, 2.94, 0.87, wall])
  } else {
    solid.push(
      [x, h + 0.16, z, w - 0.55, 0.17, d - 0.53, charcoal],
      [x + 0.15 * w, h + 0.7, z - 1, w * 0.37, 1.2, d * 0.32, '#615f5b'],
    )
    for (let i = 0; i < 3; i++)
      solid.push([
        x - w * 0.3,
        h + 0.52,
        z + i * 1.25,
        1.35,
        0.69,
        1,
        '#85837b',
      ])
    if (glass) solid.push([x, h + 1.7, z, 0.1, 3.4, 0.1, charcoal])
  }
  for (let side = 0; side < 4; side++) {
    const alongX = side % 2 === 0,
      sign = side < 2 ? 1 : -1
    const span = alongX ? w : d
    const n = Math.max(2, Math.floor(span / (glass ? 1.92 : 2.55)))
    function face(
      a: number,
      y: number,
      out: number,
      width: number,
      height: number,
      depth: number,
      color: string,
      light = false,
    ) {
      const batch = light ? lit : solid
      batch.push(
        alongX
          ? [x + a, y, z + sign * (d / 2 + out), width, height, depth, color]
          : [x + sign * (w / 2 + out), y, z + a, depth, height, width, color],
      )
    }
    for (let j = 0; j < floors; j++) {
      const y = j * 2.93 + 1.5
      if (glass || j === 0)
        face(
          0,
          y + 1.35,
          0.13,
          span + 0.32,
          0.15,
          0.33,
          glass ? '#828886' : '#d3b999',
        )
      for (let i = 0; i < n; i++) {
        const a = span * ((i + 0.5) / n - 0.5)
        const width = ((glass ? 0.9 : j === 0 ? 0.8 : 0.54) * span) / n
        const seed = (i * 37 + j * 17 + side * 23 + id * 7 + j * i * 9) % 31
        const on = seed < (j === 0 ? 23 : 16)
        const pane = on
          ? ['#ffbd75', '#d68c53', '#ffda9a'][seed % 3]
          : glass
            ? '#283948'
            : '#252d34'
        face(a, y, 0.06, width + 0.12, 2.03, 0.14, charcoal)
        face(a, y, 0.15, width, 1.83, 0.055, pane, on)
        if (!glass) {
          face(a, y - 0.99, 0.13, width + 0.46, 0.15, 0.32, '#bcaa90')
          face(a, y + 0.18, 0.19, width, 0.068, 0.052, charcoal)
        }
      }
    }
    if (side !== 0) continue
    if (bay) {
      // Projecting bay window, front gable, and a narrow raised entry.
      const a = -span * 0.18
      face(a, h * 0.47, 0.63, span * 0.43, h * 0.94, 1.27, wall)
      roofs.push([
        x + a,
        h + 0.46,
        z + d / 2 + 0.56,
        span * 0.51,
        1.29,
        1.86,
        '#453a36',
      ])
      for (let j = 0; j < floors; j++) {
        for (let i = -1; i <= 1; i++)
          face(
            a + i * 0.88,
            1.59 + j * 2.93,
            1.29,
            0.75,
            1.73,
            0.055,
            i === 1 ? '#fac577' : '#23303a',
            i === 1,
          )
        face(a, 0.6 + j * 2.93, 1.33, 3.18, 0.19, 0.35, '#d9bd98')
      }
      face(span * 0.27, 1.63, 0.32, 1.55, 2.54, 0.28, '#48262a')
      for (let i = 0; i < 3; i++)
        face(
          span * 0.27,
          0.09 + i * 0.18,
          0.75 - i * 0.22,
          1.89,
          0.19,
          1.3 - i * 0.39,
          stone,
        )
    } else if (!glass) {
      face(
        0,
        2.73,
        0.56,
        span - 0.46,
        0.28,
        1.18,
        ['#375955', '#8f3e37', '#36526c'][id % 3],
      )
      face(0, 2.55, 1.05, span - 0.57, 0.06, 0.08, '#d69b5f', true)
      face(-span * 0.24, 1.18, 0.27, 1.47, 2.48, 0.15, '#382e29')
    }
  }
  return { solid, lit, roofs, lot: [x, z, w, d, h + 2.5] as const }
})

function landscape(solid: Block[], lit: Block[], leaves: Block[]) {
  const foliage = ['#ae572a', '#883531', '#57623b', '#b87b32', '#70532a']
  function tree(x: number, z: number, s: number, seed: number) {
    solid.push(
      [x, 0.17, z, 1.65, 0.3, 1.65, '#63594b'],
      [x, 0.34, z, 1.44, 0.05, 1.44, '#312824'],
      [x, 1.57 * s, z, 0.24, 3.1 * s, 0.24, '#56382c'],
    )
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.4 + seed
      const r = i < 6 ? 1 : 0.52
      leaves.push([
        x + Math.cos(angle) * r * s,
        (3.04 + i * 0.18) * s,
        z + Math.sin(angle) * r * s,
        2.32 * s,
        2.47 * s,
        2.28 * s,
        foliage[(seed + (i % 4 === 0 ? 1 : 0)) % 5],
      ])
    }
    for (let i = 0; i < 15; i++) {
      const a = seed + i * 2.4,
        r = 0.88 + (i % 6) * 0.21
      solid.push([
        x + Math.sin(a) * r,
        0.149,
        z + Math.cos(a) * r,
        0.16,
        0.017,
        0.11,
        foliage[(seed + (i % 2)) % 5],
      ])
    }
  }
  for (const side of [-1, 1]) {
    tree(side * 18.55, 5.89, 1.12, side === 1 ? 0 : 3)
    tree(side * 20.39, -2.88, 0.89, 2)
    tree(side * 20.06, -13.31, 1.01, side === 1 ? 3 : 0)
    tree(side * 15.16, -18.95, 0.92, 1)
    tree(side * 32.02, 6.36, 0.91, 0)
    tree(side * 20, 22, 1.12, 3)
    tree(side * 16.6, 27, 1.25, 0)
    tree(side * 8.75, 29, 1.05, 2)
    tree(side * 31.12, -11, 1.18, 1)
    tree(side * 32.56, -19, 1.16, 3)
    tree(side * 8, -29, 1.23, 0)
    tree(side * 33, 19.5, 1.22, 2)
  }
  tree(-16, -11.9, 1.12, 0)
  tree(-12.92, -17.06, 0.91, 2)
  tree(3.35, -17.45, 0.99, 0)
  tree(5.52, -11.31, 0.78, 3)
  tree(16.6, -16.48, 1.18, 2)
  for (const x of gardenBenchXs) {
    solid.push(
      [x, 0.52, -12.15, 2.34, 0.16, 0.59, '#aa7548'],
      [x, 0.88, -12.44, 2.34, 0.6, 0.14, '#b78349'],
    )
    for (const dx of [-0.9, 0.9])
      solid.push([x + dx, 0.35, -12.15, 0.1, 0.58, 0.52, charcoal])
  }
  for (const x of parkBenchXs) {
    solid.push(
      [x, 0.51, 22.93, 3, 0.17, 0.68, '#a06b42'],
      [x, 0.94, 23.26, 3, 0.57, 0.12, '#a06b42'],
    )
    for (const dx of [-1, 1])
      solid.push([x + dx, 0.35, 22.95, 0.14, 0.68, 0.54, charcoal])
  }
  // Suspended yellow traffic signals at the actual side streets.
  for (const center of sideRoads)
    for (const side of [-1, 1]) {
      const x = center + side * 4.49,
        z = 12.8 + side * 5.71
      solid.push(
        [x, 3.31, z, 0.14, 6.63, 0.14, '#797570'],
        [x, 6.55, z - side * 1.9, 0.15, 0.16, 4.02, '#797570'],
      )
      for (const dz of [0, 3.76]) {
        solid.push([x, 5.71, z - side * dz, 0.55, 1.57, 0.73, '#d29227'])
        for (const dir of [-1, 1])
          for (let i = 0; i < 3; i++) {
            const active = dz === 0 ? i === 0 : i === 2
            ;(active ? lit : solid).push([
              x + (dz ? dir * 0.307 : 0),
              6.2 - i * 0.48,
              z - side * dz + (dz ? 0 : dir * 0.395),
              dz ? 0.085 : 0.32,
              0.31,
              dz ? 0.32 : 0.085,
              active ? (dz === 0 ? '#ff6047' : '#6dd8ac') : charcoal,
            ])
          }
      }
    }
}

function district() {
  const solid: Block[] = [],
    lit: Block[] = [],
    leaves: Block[] = []
  streets(solid)
  landscape(solid, lit, leaves)
  return { solid, lit, leaves }
}
const city = district()

function roadBlocks() {
  const items: Block[] = []
  for (let i = -96; i < 96; i++) {
    const x = (i + 0.5) * 1.29
    if (sideRoads.some((center) => Math.abs(x - center) < roadWidth / 2))
      continue
    for (let j = 0; j < 4; j++)
      if (i < -5 || i >= 5)
        items.push([
          x,
          0,
          3.56 + j * 1.19,
          1.277,
          0.105,
          1.17,
          ['#897663', '#786958', '#81725f'][Math.abs(i + j) % 3],
        ])
    for (const z of [7.9, 17.7])
      items.push([x, 0, z, 1.277, 0.16, 0.26, '#ada08c'])
    if (i % 3 === 0 && Math.abs(x - 1.5) > 3)
      items.push([x, -0.045, 12.8, 2, 0.012, 0.09, '#d7a75b'])
  }
  for (const center of Object.values(tracks)) {
    for (const sign of [-1, 1]) {
      const z = center + (sign * railGauge) / 2
      items.push([0, -0.033, z, 247.68, 0.016, 0.17, '#181b21'])
      items.push([0, -0.021, z + sign * 0.033, 247.68, 0.014, 0.072, '#aaa597'])
    }
  }
  for (let i = 0; i < 10; i++)
    items.push([1.45, -0.044, 8.53 + i * 0.95, 3.8, 0.014, 0.5, '#d8cfc0'])
  for (const x of [-1.3, 4.2])
    items.push([x, -0.044, 12.8, 0.13, 0.014, 4.4, '#d8cfc0'])
  return items
}

const iron = '#202928'
// Keep the railings, cast stone trim and book spines in the facade batch.
function bookshopDetails(items: Block[], h: number) {
  const stone = '#ead9b7',
    rail = '#222128'
  items.push(
    [0, h - 0.24, 3.6, 12.4, 0.25, 0.52, stone],
    [0, 3.77, 3.66, 12.32, 0.16, 0.55, stone],
  )
  for (let i = 0; i < 26; i++)
    items.push([i * 0.46 - 5.75, h - 0.53, 3.63, 0.18, 0.35, 0.3, '#b7a17e'])
  for (let level = 0; level < 3; level++) {
    const y = 3.98 + level * 3.2
    // Iron landing and roof ladder
    items.push(
      [3.6, y, 4.14, 4.24, 0.1, 1.22, rail],
      [3.6, y + 0.87, 4.73, 4.25, 0.07, 0.07, rail],
    )
    for (let i = 0; i <= 18; i++)
      items.push([
        1.5 + (i * 4.2) / 18,
        y + 0.43,
        4.73,
        0.038,
        0.87,
        0.044,
        rail,
      ])
    for (const x of [1.5, 5.7]) {
      items.push([x, y + 0.87, 4.16, 0.07, 0.07, 1.18, rail])
      for (let i = 1; i < 5; i++)
        items.push([x, y + 0.43, 4.73 - i * 0.22, 0.04, 0.88, 0.04, rail])
    }
    const x = level % 2 ? 2.25 : 5.05
    for (const dx of [-0.32, 0.32])
      items.push([x + dx, y + 1.68, 4.51, 0.06, 3.42, 0.06, rail])
    for (let i = 1; i < 12; i++)
      items.push([x, y + 0.28 * i, 4.51, 0.64, 0.046, 0.055, rail])
  }
  const covers = ['#c59551', '#773745', '#3f5561', '#dbc7a2', '#915a37']
  for (const bay of [-2, -1, 1, 2]) {
    const x = bay * 2.24
    for (let j = 0; j < 3; j++) {
      const y = 0.42 + j * 0.49
      items.push([x, y, 3.89, 1.95, 0.065, 0.19, '#543229'])
      for (let i = 0; i < 12; i++) {
        const k = Math.abs(i * 3 + j * 7 + bay) % 5
        const height = 0.26 + 0.045 * k
        items.push([
          x - 0.87 + i * 0.157,
          y + height / 2,
          3.88,
          0.135,
          height,
          0.14,
          covers[k],
        ])
      }
    }
  }
}

const levels = 4,
  h = levels * 3.2 + 0.55
function bookBlocks() {
  const items: Block[] = []
  bookshopDetails(items, h)
  for (let side = 0; side < 4; side++) {
    const across = side % 2 === 0
    const span = across ? 12 : 7
    const count = across ? 5 : 3
    const detail = (
      x: number,
      y: number,
      z: number,
      w: number,
      height: number,
      d: number,
      color: string,
    ) => {
      const sign = side < 2 ? 1 : -1
      items.push(
        across
          ? [x, y, sign * (3.5 + z), w, height, d, color]
          : [sign * (6 + z), y, x, d, height, w, color],
      )
    }
    for (let j = 0; j < levels; j++) {
      if (side === 0 && !j) continue
      for (let i = 0; i < count; i++) {
        const x = ((i - (count - 1) / 2) * span) / count,
          y = 1.77 + j * 3.2
        detail(x, y, 0.06, 1.55, 2, 0.16, iron)
        detail(
          x,
          y,
          0.16,
          1.27,
          1.78,
          0.045,
          (i * 3 + j * 2 + side + levels) % 5 < 2 ? '#ffbe71' : '#374044',
        )
        detail(x, y + 1.05, 0.15, 1.85, 0.17, 0.42, '#e8dbc3')
        detail(x, y + 0.25, 0.2, 1.32, 0.07, 0.06, iron)
        detail(x, y - 1, 0.16, 1.8, 0.14, 0.37, '#aa8b6c')
      }
    }
  }
  return items
}

export function buildExterior<T>(encode: (items: Block[]) => T) {
  function bake(items: Block[]) {
    return blockBatches(items).map(encode)
  }
  return {
    city: {
      solid: bake(city.solid),
      lit: bake(city.lit),
      leaves: bake(city.leaves),
    },
    architecture: architecture.map(({ lot, solid, lit, roofs }) => ({
      lot,
      solid: bake(solid),
      lit: bake(lit),
      roofs: bake(roofs),
    })),
    roadBlocks: bake(roadBlocks()),
    bookBlocks: bake(bookBlocks()),
    bookHeight: h,
  }
}
