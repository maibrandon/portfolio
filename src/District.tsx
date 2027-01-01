import { Cutaway } from './Cutaway'
import { Strollers } from './Strollers'
import { Promenade } from './Promenade'
import { Gardens } from './Gardens'
import { Blocks, type Block } from './Blocks'
import {
  gardenBenchXs,
  parkBenchXs,
  sideRoads,
  roadWidth,
  northRoad,
  park,
  buildings,
} from './districtPlan'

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
    // The three shops facing the park share their building's batches and fade.
    if (z > 40 && side === 2) {
      const trim = x < 0 ? '#743636' : x > 0 ? '#28544a' : '#30445c'
      const ivory = '#efce93'
      face(0, 1.34, 0.32, 1.65, 2.68, 0.28, trim)
      face(0, 1.61, 0.49, 1.24, 1.7, 0.08, '#ffd087', true)
      face(0, 1.58, 0.56, 0.065, 2.24, 0.055, trim)
      if (x === 0) {
        // A cinema marquee, ticket windows and stepped crown.
        for (let j = 0; j < 3; j++)
          face(0, h + 0.3 + j * 0.55, 0.14, 7 - 1.5 * j, 0.63, 0.56, trim)
        face(0, 3.22, 0.98, span * 0.76, 1.08, 2, trim)
        face(0, 3.22, 2, span * 0.73, 0.67, 0.1, ivory, true)
        for (let i = -6; i <= 6; i++)
          face(i * 0.9, 2.73, 2, 0.14, 0.14, 0.1, '#ffd481', true)
        for (const s of [-1, 1]) {
          face(s * 3, 1.3, 0.47, 1.7, 2.57, 0.62, trim)
          face(s * 3, 1.6, 0.81, 1.35, 1.41, 0.09, ivory, true)
          face(s * 3, 0.84, 0.93, 1.75, 0.12, 0.56, '#b88046')
        }
      } else {
        // Striped bakery awning and a neighbouring florist's planters.
        for (let i = -7; i <= 7; i++)
          face(
            (i * span) / 16,
            2.66,
            0.74,
            span / 16,
            0.33,
            1.55,
            i % 2 ? trim : ivory,
          )
        for (const s of [-1, 1]) {
          face(s * 3.25, 0.55, 0.53, 3.65, 0.6, 0.74, trim)
          for (let i = 0; i < 7; i++) {
            const a = s * 3.25 + (i - 3) * 0.48
            if (x > 0) {
              face(a, 0.99, 0.54, 0.42, 0.32, 0.42, '#557047')
              face(
                a,
                1.19,
                0.53,
                0.28,
                0.24,
                0.27,
                ['#e49383', ivory, '#bf464c'][i % 3],
              )
            } else face(a, 0.96, 0.53, 0.39, 0.21, 0.36, '#cf8a47')
          }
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
export function District() {
  return (
    <>
      <Gardens />
      <Promenade />
      <Strollers />
      <Blocks items={city.solid} />
      {city.lit.length > 0 && <Blocks items={city.lit} lit />}
      {city.leaves.length > 0 && <Blocks items={city.leaves} shape="leaves" />}
      {architecture.map(({ solid, lit, roofs, lot }) => (
        <Cutaway key={lot.join(',')} lot={lot}>
          <Blocks items={solid} />
          {lit.length > 0 && <Blocks items={lit} lit />}
          {roofs.length > 0 && <Blocks items={roofs} shape="gable" />}
        </Cutaway>
      ))}
    </>
  )
}
