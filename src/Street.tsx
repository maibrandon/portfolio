import { MollyTea } from './MollyTea'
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
  for (let i = -32; i < 32; i++) {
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
  for (let i = 0; i < 10; i++)
    items.push([1.45, -0.044, 8.53 + i * 0.95, 3.8, 0.014, 0.5, '#d8cfc0'])
  for (const x of [-1.3, 4.2])
    items.push([x, -0.044, 12.8, 0.13, 0.014, 4.4, '#d8cfc0'])
  return (
    <>
      <mesh position={[0, -0.07, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[82.56, 95.2]} />
        <meshStandardMaterial map={paving} color="#827d77" />
      </mesh>
      {box(0, -0.085, 12.8, 82.56, 0.06, 9.8, '#323339')}
      <Blocks items={items} />
      <Lamp />
    </>
  )
}

const styles = {
  books: {
    wall: '#78473a',
    trim: '#23443e',
    levels: 2,
    title: 'SECOND HAND BOOKS',
  },
  lofts: { wall: '#8c6852', trim: '#56312a', levels: 3, title: 'THE LOFTS' },
  hotel: { wall: '#69524b', trim: '#283e48', levels: 3, title: 'HOTEL' },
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

function Neighbor({ kind }: { kind: keyof typeof styles }) {
  const { wall, trim, levels } = styles[kind]
  const h = levels * 3.2 + 0.55
  const items: Block[] = []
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
        detail(x, y, 0.2, 0.07, 1.8, 0.06, iron)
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
          map={brick}
          color={kind === 'books' ? '#ededed' : '#cab6a3'}
        />
      </mesh>
      {box(0, h, 0, 12.43, 0.31, 7.4, trim)}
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
      <mesh position={[0, 3.32, 3.8]}>
        <planeGeometry args={[6.4, 0.8]} />
        <meshBasicMaterial map={signs[kind]} />
      </mesh>
      {row(2, (i) => (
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
      {lots.map((lot) => (
        <group key={lot.x + ',' + lot.z} position={[lot.x, 0, lot.z]}>
          {'url' in lot ? (
            <Suspense fallback={null}>
              <group scale={lot.scale}>
                <Model url={lot.url} />
              </group>
            </Suspense>
          ) : lot.building === 'tea' ? (
            <MollyTea />
          ) : (
            <Neighbor kind={lot.building} />
          )}
        </group>
      ))}
    </>
  )
}
