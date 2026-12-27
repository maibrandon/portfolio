import { Traffic } from './Traffic'
import { Dundas } from './Dundas'
import { tracks, railGauge } from './transit'
import { MaiTea } from './MaiTea'
import { Suspense, useLayoutEffect, useRef } from 'react'
import * as T from 'three'
import { lots, streetLamp } from './block'
import { box, ball, cyl, glow, row, paint, paving, brick, glass } from './parts'
import { Model } from './SceneProps'

// Batch repeated masonry, trim and street markings into one draw per group.
type Block = [number, number, number, number, number, number, string]
function Blocks({ items }: { items: Block[] }) {
  const ref = useRef<T.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const mesh = ref.current
    items.forEach(([x, y, z, w, h, d, color], i) => {
      mesh.setMatrixAt(
        i,
        new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
      )
      mesh.setColorAt(i, new T.Color(color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items])
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, items.length]}
      receiveShadow
    >
      <boxGeometry />
      <meshStandardMaterial />
    </instancedMesh>
  )
}

const iron = '#202928',
  brass = '#b0874e'
function Lamp() {
  return (
    <group position={streetLamp}>
      {cyl(0, 0.12, 0, 0.29, 0.24, iron)}
      {cyl(0, 0.54, 0, 0.18, 0.75, iron)}
      {cyl(0, 2.52, 0, 0.075, 3.7, iron)}
      {row(3, (i) => cyl(0, [0.9, 3.93, 4.25][i], 0, 0.13, 0.09, brass))}
      {cyl(0, 4.33, 0, 0.37, 0.13, iron)}
      {cyl(0, 4.8, 0, 0.3, 0.81, '!#fff2c5')}
      {row(6, (i) => (
        <group rotation-y={(i * Math.PI) / 3}>
          {cyl(0.31, 4.8, 0, 0.026, 0.87, iron)}
        </group>
      ))}
      <mesh position-y={5.36}>
        <cylinderGeometry args={[0.11, 0.53, 0.35, 8]} />
        <meshStandardMaterial color={iron} />
      </mesh>
      {ball(0, 5.62, 0, 0.1, 0.15, 0.1, brass)}
      {glow(0, 4.8, 0.33, 2.6)}
      <pointLight
        position={[0, 4.65, 0]}
        intensity={34}
        distance={8.5}
        color="#ffb754"
      />
    </group>
  )
}

function Road() {
  const items: Block[] = []
  for (let i = -96; i < 96; i++) {
    const x = (i + 0.5) * 1.29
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
  return (
    <>
      <mesh position={[0, -0.07, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[247.68, 285.6]} />
        <meshStandardMaterial map={paving} color="#827d77" />
      </mesh>
      {box(0, -0.085, 12.8, 247.68, 0.06, 9.8, '#323339')}
      <Blocks items={items} />
      <Lamp />
      <Dundas />
    </>
  )
}

const styles = {
  books: {
    wall: '#d9c4a1',
    trim: '#922d39',
    levels: 4,
    title: 'SECOND HAND BOOKS',
  },
  lofts: { wall: '#8c6852', trim: '#56312a', levels: 3, title: 'THE LOFTS' },
  hotel: { wall: '#69524b', trim: '#283e48', levels: 2, title: 'HOTEL' },
  bakery: { wall: '#a07a59', trim: '#774037', levels: 2, title: 'BAKERY' },
}
const signs = Object.fromEntries(
  Object.entries(styles).map(([id, s]) => [
    id,
    paint(512, 64, (c) => {
      c.fillStyle = s.trim
      c.fillRect(0, 0, 512, 64)
      c.fillStyle = '#f2ca91'
      c.font = 'bold 34px Georgia'
      c.textAlign = 'center'
      c.fillText(s.title, 256, 44, 470)
    }),
  ]),
)

const limestone = paint(768, 832, (c) => {
  c.fillStyle = '#937f68'
  c.fillRect(0, 0, 768, 832)
  for (let j = 0; j < 52; j++)
    for (let i = -1; i < 16; i++) {
      c.fillStyle = ['#e8d3ae', '#dac6a3', '#e3cfae', '#dfc9a9'][
        Math.abs(7 * i + j * 3 + i * j) % 4
      ]
      c.fillRect(i * 48 + (j % 2) * 24, 16 * j, 47, 15)
    }
})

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

function Neighbor({ kind }: { kind: keyof typeof styles }) {
  const { wall, trim, levels } = styles[kind]
  const books = kind === 'books'
  const h = levels * 3.2 + 0.55
  const items: Block[] = []
  if (books) bookshopDetails(items, h)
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
        if (books) detail(x, y + 1.05, 0.15, 1.85, 0.17, 0.42, '#e8dbc3')
        else detail(x, y, 0.2, 0.07, 1.8, 0.06, iron)
        detail(x, y + 0.25, 0.2, 1.32, 0.07, 0.06, iron)
        detail(x, y - 1, 0.16, 1.8, 0.14, 0.37, '#aa8b6c')
      }
    }
  }
  return (
    <>
      {box(0, h / 2, 0, 12, h, 7, wall)}
      <mesh position={[0, h / 2, 3.51]}>
        <planeGeometry args={[12, h]} />
        <meshStandardMaterial
          map={books ? limestone : brick}
          color={books ? '#ffffff' : '#cab6a3'}
        />
      </mesh>
      {box(0, h, 0, 12.43, 0.31, 7.4, books ? '#e5cda8' : trim)}
      {box(0, h + 0.17, 0, 12.12, 0.11, 7.13, iron)}
      {box(-3, h + 0.58, -1, 2.3, 0.84, 1.7, '#5a554b')}
      {box(-3, h + 1, -1, 2.48, 0.11, 1.82, iron)}
      <Blocks items={items} />
      {box(0, 1.8, 3.6, 12, 3.6, 0.3, trim)}
      {row(5, (i) => (
        <group position={[(i - 2) * 2.24, 1.54, 3.78]}>
          <mesh>
            <planeGeometry args={[1.96, 2.38]} />
            <meshBasicMaterial
              map={glass}
              color={i === 2 ? '#785c41' : '#ca986f'}
            />
          </mesh>
          {box(0, 0.51, 0.05, 2, 0.08, 0.1, iron)}
          {box(0, 0, 0.05, 0.06, 2.4, 0.1, iron)}
          {box(0, -1.25, 0.08, 2.18, 0.13, 0.28, trim)}
        </group>
      ))}
      <mesh position={[books ? -2.1 : 0, 3.32, 3.8]}>
        <planeGeometry args={[6.4, 0.8]} />
        <meshBasicMaterial map={signs[kind]} />
      </mesh>
      {!books &&
        row(2, (i) => (
          <group position={[(i ? 1 : -1) * 3.42, 2.85, 4.16]} rotation-x={0.29}>
            {box(0, 0, 0, 4.55, 0.14, 1.12, trim)}
            {box(0, -0.08, 0.53, 4.55, 0.21, 0.08, '#bb965d')}
          </group>
        ))}
    </>
  )
}

export function Street() {
  return (
    <>
      <Road />
      <Traffic />
      {lots.map((lot) => (
        <group key={lot.x + ',' + lot.z} position={[lot.x, 0, lot.z]}>
          {'url' in lot ? (
            <Suspense fallback={null}>
              <group scale={lot.scale}>
                <Model url={lot.url} />
              </group>
            </Suspense>
          ) : lot.building === 'tea' ? (
            <MaiTea />
          ) : (
            <Neighbor kind={lot.building} />
          )}
        </group>
      ))}
    </>
  )
}
