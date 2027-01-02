import { BlueHorn } from './BlueHorn'
import { ServiceLever, DraftTower, DisplayCabinet } from './BarDetails'
import {
  room,
  darts,
  chairRadius,
  jukebox,
  width,
  depth,
  cx,
  cz,
  middleRow,
  booths,
  tables,
  pendants,
  rearWindows,
  signX,
  columnX,
  bar,
  barEnd,
} from './roomPlan'
import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import {
  Color,
  Matrix4,
  type InstancedMesh,
  type Group,
  type Texture,
} from 'three'
import { box, ball, cyl, glow, row, paint, glass } from './parts'
import { Cutaway } from './Cutaway'
import { StaticParts } from './StaticParts'

const oak = '#6a3622',
  trim = '#3c1d17',
  gold = '#cf9246',
  red = '#a82630',
  pine = '#184638'
const dart = paint(256, 256, (c) => {
  for (let j = 0; j < 20; j++) {
    for (const [r, color] of [
      [128, '#191411'],
      [107, j % 2 ? '#377461' : '#b83726'],
      [98, j % 2 ? '#f2d2a0' : '#191411'],
      [65, j % 2 ? '#377461' : '#b83726'],
      [56, j % 2 ? '#f2d2a0' : '#191411'],
      [14, '#377461'],
      [7, '#b83726'],
    ] as const) {
      c.fillStyle = color
      c.beginPath()
      c.moveTo(128, 128)
      c.arc(128, 128, r, (j * Math.PI) / 10, ((j + 1) * Math.PI) / 10 + 0.005)
      c.fill()
    }
  }
})
const board = paint(384, 480, (c) => {
  c.fillStyle = '#14251e'
  c.fillRect(0, 0, 384, 480)
  c.textAlign = 'center'
  c.fillStyle = '#ffce85'
  c.font = 'italic 55px Georgia'
  c.fillText('On Tap', 192, 88)
  c.fillRect(40, 114, 304, 3)
  c.fillStyle = '#f5ebcf'
  c.font = '32px Georgia'
  ;['House Lager', 'Amber Ale', 'Dry Cider', 'Dark Stout'].forEach((s, i) =>
    c.fillText(s, 192, 184 + i * 70),
  )
})
function Panel({ map, w, h }: { map: Texture; w: number; h: number }) {
  return (
    <mesh>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent />
    </mesh>
  )
}
export function Candle() {
  return (
    <>
      {cyl(0, 0.03, 0, 0.21, 0.06, gold)}
      {cyl(0, 0.175, 0, 0.145, 0.27, '#ffe9ba')}
      {ball(0, 0.38, 0, 0.055, 0.12, 0.055, '!#fff7cb')}
      {glow(0, 0.39, 0, 1.14)}
    </>
  )
}
export function Chair({ simple = false }: { simple?: boolean }) {
  return (
    <>
      {row(4, (j) =>
        box(
          j % 2 ? 0.38 : -0.38,
          0.47,
          j > 1 ? 0.36 : -0.36,
          0.105,
          0.94,
          0.105,
          oak,
        ),
      )}
      {box(0, 0.94, 0, 1, 0.2, 1, oak)}
      {box(0, 1.08, 0, 0.97, 0.15, 0.97, red, simple ? 0 : 0.07)}
      {row(4, (j) =>
        box((j - 1.5) * 0.285, 1.51, 0.41, 0.095, 1.07, 0.11, oak),
      )}
      {box(0, 2, 0.41, 1.1, 0.22, 0.17, oak)}
    </>
  )
}
function Table({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      {cyl(0, 0.12, 0, 0.63, 0.16, trim)}
      {cyl(0, 0.78, 0, 0.18, 1.38, oak)}
      {cyl(0, 1.42, 0, 1.21, 0.16, gold)}
      {cyl(0, 1.52, 0, 1.26, 0.15, '#975335')}
      <group position-y={1.6}>
        <Candle />
      </group>
      {row(3, (i) => (
        <group rotation-y={(i * 2 * Math.PI) / 3}>
          <group position-z={chairRadius}>
            <Chair simple={z > 7} />
          </group>
        </group>
      ))}
    </group>
  )
}
function Lights({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 4.62, z]}>
      {cyl(0, 1.26, 0, 0.028, 2.52, trim)}
      {cyl(0, 0.39, 0, 0.14, 0.21, gold)}
      {ball(0, 0.12, 0, 0.67, 0.35, 0.67, pine)}
      {cyl(0, 0.02, 0, 0.69, 0.085, gold)}
      {ball(0, -0.053, 0, 0.62, 0.165, 0.62, '!#fff1aa')}
      {glow(0, -0.21, 0.12, 2.4)}
    </group>
  )
}
function Counter({ count }: { count: number }) {
  const w = 2 * count
  return (
    <>
      {box(0, 1, 0, w, 2, 1.18, oak)}
      {row(count, (i) => (
        <group position-x={2 * i - count + 1}>
          {box(0, 1, 0.6, 1.8, 1.6, 0.06, trim)}
          {box(0, 1, 0.65, 1.58, 1.38, 0.064, '#83482a')}
          {(count === 3 ? i > 0 : i !== 3 && i !== 4) && (
            <group>
              {cyl(0, 0.74, 1.66, 0.43, 0.12, gold)}
              {cyl(0, 0.7, 1.66, 0.119, 1.4, trim)}
              {cyl(0, 0.09, 1.66, 0.49, 0.15, trim)}
              {cyl(0, 1.33, 1.66, 0.52, 0.11, gold)}
              {cyl(0, 1.47, 1.66, 0.5, 0.186, red)}
            </group>
          )}
        </group>
      ))}
      <group position={[0, 0.39, 0.94]} rotation-z={Math.PI / 2}>
        {cyl(0, 0, 0, 0.05, w, gold)}
      </group>
      {row(count, (i) =>
        box(i * 2 - count + 1, 0.39, 0.8, 0.09, 0.09, 0.36, gold),
      )}
      {box(0, 2.135, 0.806, w + 0.16, 0.14, 0.086, '#54251b', 0.035)}
      {box(0, 2.206, 0.837, w + 0.1, 0.019, 0.025, '#d79051')}
      {box(0, 2, 0, w + 0.24, 0.14, 1.55, gold)}
      {box(0, 2.15, 0, w + 0.28, 0.23, 1.62, '#793b24', 0.08)}
    </>
  )
}
function Bar() {
  return (
    <>
      <group position={[bar.x, 0, bar.z]} rotation-y={-Math.PI / 2}>
        <Counter count={bar.length / 2} />
      </group>
      <group position={[barEnd.x, 0, barEnd.z]}>
        <Counter count={3} />
      </group>
      <DraftTower />
      <group position={[bar.x, 2.27, bar.z + 4.66]} rotation-y={-Math.PI / 2}>
        {box(0, 0.022, 0, 2.35, 0.044, 0.97, '#19312b', 0.02)}
        {row(2, (i) =>
          box(0, 0.047, i ? 0.419 : -0.419, 2.24, 0.009, 0.017, gold),
        )}
        {row(3, (i) => cyl((i - 1) * 0.62, 0.068, 0, 0.236, 0.05, '#d9ae70'))}
      </group>
      <pointLight
        position={[14, 4, -9]}
        intensity={32}
        color="#ffae56"
        distance={13}
      />
      <group position={[barEnd.x + 0.35, 2.27, barEnd.z]}>
        {box(0, 0.18, 0, 1, 0.36, 0.78, trim, 0.06)}
        {box(0, 0.45, 0, 0.8, 0.29, 0.61, '#282424')}
        {box(0, 0.59, 0.26, 0.72, 0.33, 0.11, trim)}
        {box(0, 0.6, 0.325, 0.57, 0.18, 0.025, '!#a1c891')}
      </group>
    </>
  )
}
function Bottles() {
  return (
    <group position={[0, 0, 0.38]}>
      {box(0, 2.95, 0, 11, 5.6, 0.45, trim)}
      {row(4, (i) =>
        box((i - 1.5) * 2.68, 3.48, 0.21, 2.51, 3.94, 0.06, '#372519'),
      )}
      {row(3, (j) => (
        <group position={[0, 1.98 + j * 1.26, 0.47]}>
          {box(0, 0, 0, 11, 0.15, 0.76, oak)}
          {box(0, -0.075, 0.31, 10.97, 0.036, 0.08, '!#ffbb52')}
          {row(24, (i) => (
            <group
              position-x={(i - 11.5) * 0.443}
              scale-y={0.79 + ((i * 7 + j) % 5) * 0.06}
            >
              {cyl(
                0,
                0.42,
                0,
                0.15,
                0.66,
                ['#32634b', '#9f531b', '#416355', '#772d1c'][(i + j * 3) % 4],
              )}
              {cyl(0, 0.867, 0, 0.064, 0.31, '#274635')}
              {cyl(0, 1.02, 0, 0.074, 0.08, gold)}
              {cyl(0, 0.431, 0, 0.152, 0.24, i % 3 ? '#eed6a2' : '#b44a2c')}
            </group>
          ))}
        </group>
      ))}
      {row(5, (i) => box((i - 2) * 2.685, 3.65, 0.54, 0.107, 4.05, 0.7, oak))}
      {box(0, 5.72, 0.41, 11.29, 0.22, 1.23, oak)}
    </group>
  )
}
function WindowBay() {
  return (
    <group position={[0, 3.4, 0.22]}>
      {box(0, 0, 0, 4.7, 4.27, 0.39, trim)}
      <group position-z={0.202}>
        <Panel map={glass} w={4.23} h={3.84} />
      </group>
      {row(5, (i) => box((i - 2) * 0.712, 0, 0.24, 0.057, 3.9, 0.1, trim))}
      {row(3, (i) => box(0, (i - 1) * 0.965, 0.24, 4.29, 0.07, 0.11, trim))}
      {box(0, -2.02, 0.17, 4.77, 0.17, 0.74, oak)}
    </group>
  )
}
function Paneling({ w }: { w: number }) {
  return (
    <>
      {' '}
      <mesh position={[0, wallHeight / 2, 0.16]} receiveShadow>
        <planeGeometry args={[w, wallHeight]} />
        <meshStandardMaterial color={pine} />
      </mesh>
      {box(0, 0.92, 0.16, w, 1.84, 0.22, oak)}
      {row(Math.floor(w), (i) =>
        box(i - (Math.floor(w) - 1) / 2, 0.96, 0.28, 0.85, 1.44, 0.06, trim),
      )}
      {box(0, 1.89, 0.25, w, 0.18, 0.35, trim)}
    </>
  )
}
// One continuous inward face keeps the near cutaway clear at high angles.
const wallHeight = 30

// This sill remains when the upper wall fades. Leave the door threshold open.
function Sill({ w }: { w: number }) {
  return (
    <>
      {box(0, 0.33, 0, w, 0.66, 0.32, trim)}
      {box(0, 0.69, 0, w, 0.1, 0.39, oak)}
      {box(0, 0.61, -0.17, w, 0.025, 0.025, gold)}
    </>
  )
}
function Wall({
  x,
  z,
  w,
  yaw,
  children,
}: {
  x: number
  z: number
  w: number
  yaw: number
  children: ReactNode
}) {
  const entry = z === room.back
  const sections = (Part: typeof Sill) =>
    entry ? (
      [-1, 1].map((side) => {
        const edge = side < 0 ? room.left - 0.2 : room.right + 0.2
        return (
          <group key={side} position-x={(edge + side * 1.94) / 2 - cx}>
            <Part w={Math.abs(edge) - 1.94} />
          </group>
        )
      })
    ) : (
      <Part w={w} />
    )
  return (
    <>
      <group position={[x, 0, z]} rotation-y={yaw}>
        <StaticParts>{sections(Sill)}</StaticParts>
      </group>
      <Cutaway yaw={yaw}>
        {entry && <Entry />}
        <group position={[x, 0, z]} rotation-y={yaw}>
          <StaticParts>
            {sections(Paneling)}
            {entry && (
              <mesh
                position={[-cx, (wallHeight + 4.9) / 2, 0.16]}
                receiveShadow
              >
                <planeGeometry args={[3.88, wallHeight - 4.9]} />
                <meshStandardMaterial color={pine} />
              </mesh>
            )}
            {box(0, wallHeight - 0.05, 0.1, w, 0.32, 0.6, trim)}
            {box(0, wallHeight - 0.26, 0.24, w, 0.07, 0.22, gold)}
            {children}
          </StaticParts>
        </group>
      </Cutaway>
    </>
  )
}
function Lamp() {
  return (
    <group position={[0, 3.57, 0.56]}>
      {box(0, 0, -0.25, 0.4, 0.92, 0.28, trim)}
      {cyl(0, 0, 0, 0.195, 0.61, '!#ffea93')}
      {row(2, (i) => cyl(0, i ? 0.34 : -0.34, 0, 0.23, 0.09, gold))}
      {glow(0, 0, 0.24, 2.4)}
    </group>
  )
}

function Banquette({ x, z, yaw = 0 }: { x: number; z: number; yaw?: number }) {
  const menuZ = x === booths[3][0] && z === booths[3][1] ? 1.7 : -1.7
  return (
    <group position={[x, 0, z]} rotation-y={yaw}>
      {row(2, (i) => (
        <group position-x={i ? 2.05 : -2.05} rotation-y={i ? Math.PI : 0}>
          {box(0, 0.54, 0, 1.56, 1.08, 4.55, oak)}
          {box(0.09, 1.09, 0, 1.45, 0.32, 4.55, red, 0.15)}
          {box(-0.69, 1.37, 0, 0.38, 2.74, 4.6, trim, 0.07)}
          {box(-0.69, 2.75, 0, 0.45, 0.1, 4.65, gold)}
          {row(7, (j) =>
            box(-0.416, 1.94, (j - 3) * 0.64, 0.43, 1.58, 0.63, red, 0.16),
          )}
        </group>
      ))}
      {box(0, 0.85, 0, 0.45, 1.7, 2.58, trim)}
      {box(0, 1.72, 0, 2.33, 0.095, 4.21, gold)}
      {box(0, 1.84, 0, 2.44, 0.2, 4.27, '#904826', 0.07)}
      <group position-y={1.95}>
        <Candle />
      </group>
      {box(0, 2, menuZ, 0.75, 0.12, 0.44, trim)}
      {box(0, 2.43, menuZ, 0.63, 0.86, 0.14, '#f9ddb1')}
    </group>
  )
}

const wayOut = paint(256, 80, (c) => {
  c.fillStyle = '#296b46'
  c.fillRect(0, 0, 256, 80)
  c.fillStyle = '#eaffaa'
  c.textAlign = 'center'
  c.font = 'bold 59px Arial'
  c.fillText('EXIT', 128, 62)
})
function Entry() {
  const extraDepth = 0.95
  const centre = -1.23 - extraDepth / 2
  const depth = 3.05 + extraDepth
  return (
    <group position={[0, 0, room.back + 0.42]}>
      <StaticParts>
        {box(0, 2.5, -2.7 - extraDepth, 4.26, 5, 0.2, trim)}
        {box(0, 2.4, -2.56 - extraDepth, 3.88, 4.8, 0.05, '!#915941')}
        {box(0, 4.76, 0.2, 3.84, 0.16, 0.24, trim)}
        {box(0, 4.94, centre, 4.3, 0.22, depth, trim)}
        {box(0, 0, centre, 4.3, 0.11, depth, oak)}
        {row(2, (i) =>
          box(i ? 2.04 : -2.04, 2.45, centre, 0.24, 4.9, depth, trim),
        )}
      </StaticParts>
      {row(2, (i) => (
        <group
          name={i ? 'door-right' : 'door-left'}
          position={[i ? 1.92 : -1.92, 0, 0.22]}
        >
          <group position={[i ? -0.96 : 0.96, 0, -0.22]}>
            <StaticParts>
              {box(0, 2.34, 0.22, 1.92, 4.68, 0.14, oak)}
              {box(0, 3.17, 0.32, 1.52, 2.48, 0.1, '#2c3731')}
              {box(0, 1, 0.32, 1.52, 1.48, 0.11, trim)}
              {row(2, (j) =>
                box(0, 2.85 + j * 0.73, 0.395, 1.59, 0.083, 0.06, oak),
              )}
              {box(0, 3.18, 0.394, 0.07, 2.48, 0.064, oak)}
              {box(i ? -0.73 : 0.73, 1.97, 0.46, 0.07, 0.68, 0.11, gold)}
            </StaticParts>
          </group>
        </group>
      ))}
      <group position={[0, 5.33, 0.33]}>
        {box(0, 0, -0.3, 1.68, 0.52, 0.58, '#204932')}
        <Panel map={wayOut} w={1.68} h={0.52} />
      </group>
      {box(0, 0.04, 1.23, 4.74, 0.062, 1.94, '#352e23')}
    </group>
  )
}

function Jukebox() {
  return (
    <group position={[jukebox.x, 0, jukebox.z]} rotation-y={0.73}>
      {box(0, 1.31, 0, 2.22, 2.62, 1.28, pine, 0.19)}
      <group rotation-x={Math.PI / 2}>
        {cyl(0, 0, -2.4, 1.11, 1.23, pine)}
        {cyl(0, 0.64, -2.4, 0.96, 0.08, '!#ffc063')}
        {cyl(0, 0.695, -2.4, 0.81, 0.052, trim)}
        {cyl(0, 0.73, -2.4, 0.54, 0.05, '#15191a')}
        {cyl(0, 0.77, -2.4, 0.18, 0.05, red)}
      </group>
      {row(2, (i) =>
        box(i ? 0.95 : -0.95, 1.34, 0.66, 0.12, 2.17, 0.08, '!#ffbc56'),
      )}
      {box(0, 1.86, 0.75, 1.77, 0.48, 0.21, gold)}
      {row(9, (i) =>
        box((i - 4) * 0.17, 1.91, 0.86, 0.126, 0.33, 0.04, '#ffedc1'),
      )}
      {box(0, 0.93, 0.65, 1.41, 1.13, 0.1, trim)}
      {row(9, (i) => box((i - 4) * 0.143, 0.93, 0.72, 0.04, 1.08, 0.055, gold))}
      {glow(0, 2.86, 0.81, 1.52)}
    </group>
  )
}

// One painted layer for candle pools and diffused window reflections.
// Leave a uniform border beyond every pool so clamping never smears light.
const lightSpan = 54
const floorLight = paint(lightSpan * 18, lightSpan * 18, (c) => {
  c.scale(18, 18)
  c.translate(lightSpan / 2 - cx, lightSpan / 2 - cz)
  c.fillStyle = '#10070b77'
  c.fillRect(cx - lightSpan / 2, cz - lightSpan / 2, lightSpan, lightSpan)
  c.fillStyle = '#100708b5'
  c.beginPath()
  c.rect(cx - lightSpan / 2, cz - lightSpan / 2, lightSpan, lightSpan)
  c.rect(room.left, room.back, width, depth)
  c.fill('evenodd')
  for (const [x, z, r] of [
    ...tables.map(([x, z]) => [x, z, 3.35]),
    ...booths.map(([x, z]) => [x, z, 4.3]),
    [13, -8, 7],
    [13, -15, 5],
    [0, 2, 7],
  ]) {
    const g = c.createRadialGradient(x, z, 0, x, z, r)
    g.addColorStop(0, '#ffb56460')
    g.addColorStop(1, '#ff932000')
    c.fillStyle = g
    c.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  // Bake contact shade into the same light map as the candle pools.
  for (const [x, z] of tables) {
    const shadow = c.createRadialGradient(x, z, 0, x, z, 1.65)
    shadow.addColorStop(0, '#1d0c08ab')
    shadow.addColorStop(1, '#1d0c0800')
    c.fillStyle = shadow
    c.fillRect(x - 1.65, z - 1.65, 3.3, 3.3)
  }
  for (const x of rearWindows) {
    for (let i = 0; i < 160; i++) {
      const z = room.back + i * 0.068
      c.fillStyle =
        'rgba(255,211,148,' +
        0.15 * (1 - i / 160) * (1 + Math.sin(i * 17)) * 0.5 +
        ')'
      c.fillRect(
        x - 2 + 0.4 * Math.sin(i * 32),
        z,
        3.6 + 0.8 * Math.sin(i * 39),
        0.043,
      )
    }
  }
})
// Continue the same staggered plank courses past the cutaway. Only the
// top faces are visible, so a single instanced plane replaces the boxes.
const plankColors = ['#693921', '#75442b', '#613524', '#80482d', '#703c26'].map(
  (c) => new Color(c),
)
const columns = 56,
  rows = columns * 11
const span = rows * 0.5
// Centre the painted area on the cutaway and carry the base tint to the edges.
floorLight.repeat.set(span / lightSpan, span / lightSpan)
floorLight.offset.set((1 - span / lightSpan) / 2, (1 - span / lightSpan) / 2)
function Floor() {
  const boards = useRef<InstancedMesh>(null!)
  useLayoutEffect(() => {
    const instance = boards.current
    const matrix = new Matrix4()
      .makeRotationX(-Math.PI / 2)
      .multiply(new Matrix4().makeScale(5.5 - 0.031, 0.48, 1))
    for (let j = 0; j < rows; j++) {
      const course = j - rows / 2 + depth
      for (let i = 0; i < columns; i++) {
        const plank = i - columns / 2
        const index = j * columns + i
        const shift = (((course % 3) + 3) % 3) * 1.26
        instance.setMatrixAt(
          index,
          matrix.setPosition(
            room.left + (plank + 0.5) * 5.5 - shift,
            0.01,
            room.back + (course + 0.5) * 0.5,
          ),
        )
        instance.setColorAt(
          index,
          plankColors[(((plank + course * 3) % 5) + 5) % 5],
        )
      }
    }
    instance.instanceMatrix.needsUpdate = true
    instance.instanceColor!.needsUpdate = true
    instance.computeBoundingSphere()
  }, [])
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[cx, -0.003, cz]}>
        <planeGeometry args={[span, span]} />
        <meshStandardMaterial color={trim} />
      </mesh>
      <instancedMesh
        ref={boards}
        args={[undefined, undefined, columns * rows]}
        receiveShadow
      >
        <planeGeometry />
        <meshStandardMaterial />
      </instancedMesh>
      <mesh rotation-x={-Math.PI / 2} position={[cx, 0.018, cz]}>
        <planeGeometry args={[span, span]} />
        <meshBasicMaterial map={floorLight} transparent depthWrite={false} />
      </mesh>
    </>
  )
}
function Gallery() {
  return (
    <group position-y={3.82}>
      {row(3, (i) => (
        <group position={[(i - 1) * 1.94, 0, 0.25]}>
          {box(0, 0, 0, 1.7, 2.1, 0.15, trim)}
          {box(0, 0, 0.082, 1.52, 1.92, 0.035, gold)}
          {box(0, 0, 0.11, 1.4, 1.8, 0.03, [red, '#27404a', '#3d6146'][i])}
          {ball(0, 0.23, 0.13, 0.45, 0.45, 0.027, '#e5ba75')}
          {row(3, (j) =>
            box(
              0,
              -0.45 - 0.14 * j,
              0.13,
              1 - 0.2 * j,
              0.048,
              0.035,
              '#f8db99',
            ),
          )}
        </group>
      ))}
    </group>
  )
}
// Keep the hanging shades out of the line of sight in the floor plan.
function Pendants() {
  const group = useRef<Group>(null!)
  useFrame(({ camera }) => {
    group.current.visible = camera.matrixWorld.elements[9] < 0.97
  })
  return (
    <group ref={group}>
      {[-Math.PI / 2, 0, Math.PI / 2].map((yaw) => (
        <Cutaway key={yaw} yaw={yaw}>
          <StaticParts>
            {yaw === -Math.PI / 2 && (
              <>
                {box(bar.x, 7.14, bar.z - 2.2, 0.14, 0.14, 6.5, trim)}
                {[-5.25, 0.8].map((offset) => (
                  <group key={offset} position-z={bar.z + offset}>
                    {box(
                      (bar.x + room.right) / 2,
                      7.14,
                      0,
                      room.right - bar.x,
                      0.14,
                      0.14,
                      trim,
                    )}
                  </group>
                ))}
                {box(
                  (barEnd.x + room.right) / 2,
                  7.14,
                  barEnd.z,
                  room.right - barEnd.x,
                  0.14,
                  0.14,
                  trim,
                )}
                <Lights x={barEnd.x} z={barEnd.z} />
                {[-5.25, -2.1, 0.8].map((offset) => (
                  <Lights key={offset} x={bar.x} z={bar.z + offset} />
                ))}
              </>
            )}
            {pendants.map(([x, z]) => {
              const dx = x < cx ? room.left - x : room.right - x
              const dz = room.back - z
              const wall =
                Math.abs(dx) < Math.abs(dz) ? (-Math.sign(dx) * Math.PI) / 2 : 0
              if (wall !== yaw) return null
              return (
                <group key={x + ',' + z} position={[x, 0, z]}>
                  {yaw
                    ? box(dx / 2, 7.14, 0, Math.abs(dx), 0.14, 0.14, trim)
                    : box(0, 7.14, dz / 2, 0.14, 0.14, Math.abs(dz), trim)}
                  <Lights x={0} z={0} />
                </group>
              )
            })}
          </StaticParts>
        </Cutaway>
      ))}
    </group>
  )
}

export function PubRoom() {
  return (
    <>
      <ServiceLever />
      <StaticParts>
        <Floor />
        <group position={[darts.playerX, 0.063, darts.playerZ]}>
          {box(0, 0, 0, 2.24, 0.047, 2.04, trim, 0.02)}
          {box(0, 0.026, 0, 2.13, 0.012, 1.93, gold)}
          {box(0, 0.036, 0, 2.06, 0.012, 1.86, pine)}
          {box(0.68, 0.048, 0, 0.088, 0.012, 1.83, '#f5d39d')}
          {row(7, (i) => (
            <group
              position={[-0.84, 0.049, (i - 3) * 0.245]}
              rotation-y={Math.PI / 4}
            >
              {box(0, 0, 0, 0.079, 0.012, 0.079, gold)}
            </group>
          ))}
        </group>
        <Bar />
        {tables.map(([x, z]) => (
          <Table key={x + ',' + z} x={x} z={z} />
        ))}
        {booths.map(([x, z, yaw]) => (
          <Banquette key={x + ',' + z} x={x} z={z} yaw={yaw} />
        ))}
        <Jukebox />
        {row(2, (i) => (
          <group position={[columnX, 0, middleRow + (i ? 4.5 : -4.5)]}>
            {box(0, 2.75, 0, 1.02, 5.5, 1.02, pine)}
            {box(0, 1.24, 0, 1.14, 2.48, 1.14, oak)}
            {row(2, (j) => box(0, j ? 5.42 : 2.49, 0, 1.28, 0.2, 1.28, trim))}
            {box(0, 2.65, 0, 1.21, 0.09, 1.21, gold)}
            <Lamp />
          </group>
        ))}
        <pointLight
          position={[-10, 4, -8]}
          intensity={28}
          distance={13}
          color="#ffb659"
        />
      </StaticParts>
      <Pendants />
      <Wall x={cx} z={room.back} w={width + 0.4} yaw={0}>
        <group position-x={rearWindows[0] - cx}>
          <WindowBay />
        </group>
        <group position-x={rearWindows[1] - cx}>
          <WindowBay />
        </group>
        <group position-x={signX - cx}>
          <Lamp />
        </group>
        <group position={[-3.9 - cx, 3.82, 0.17]} scale={0.72}>
          <BlueHorn />
        </group>
        <group position-x={4.12}>
          <Lamp />
        </group>
        <group position-x={8.25}>
          <Gallery />
        </group>
        <group position={[13.01, 3.7, 0.24]}>
          <Panel map={board} w={2} h={2.5} />
        </group>
        <group position-x={17.43} scale-x={0.54}>
          <Bottles />
        </group>
      </Wall>
      <Wall x={cx} z={room.front} w={width + 0.4} yaw={Math.PI}>
        {[-16, -8, 0, 8, 16].map((x) => (
          <group key={x} position-x={x}>
            <WindowBay />
          </group>
        ))}
        {[-12, -4, 4, 12].map((x) => (
          <group key={x} position-x={x}>
            <Lamp />
          </group>
        ))}
      </Wall>
      <Wall x={room.left} z={cz + 0.2} w={depth - 0.4} yaw={Math.PI / 2}>
        {row(2, (i) => (
          <group position-x={i ? 8 : -8}>
            <WindowBay />
          </group>
        ))}
        <Gallery />
        {row(2, (i) => (
          <group position-x={i ? 4 : -4}>
            <Lamp />
          </group>
        ))}
      </Wall>
      <Wall x={room.right} z={cz + 0.2} w={depth - 0.4} yaw={-Math.PI / 2}>
        <group position-x={-13}>
          <DisplayCabinet />
        </group>
        <group position-x={-6}>
          <Lamp />
        </group>
        <group
          position={[darts.z - (cz + 0.2), darts.y, room.right - darts.boardX]}
        >
          <group rotation-x={Math.PI / 2}>
            {cyl(0, -0.121, 0, 1.48, 0.19, trim)}
            {cyl(0, -0.02, 0, 1.39, 0.03, gold)}
          </group>
          <Panel map={dart} w={2.64} h={2.64} />
        </group>
        <group position-x={darts.z - (cz + 0.2) + 5.5}>
          <Gallery />
        </group>
      </Wall>
    </>
  )
}
