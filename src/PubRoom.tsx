import { useFrame } from '@react-three/fiber'
import { useRef, type ReactNode } from 'react'
import type { Group, Texture } from 'three'
import { box, ball, cyl, glow, row, paint, glass, sign, brick } from './parts'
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
export function Pint() {
  return (
    <>
      {cyl(0, 0.012, 0, 0.205, 0.024, '#dbc597')}
      {cyl(0, 0.25, 0, 0.145, 0.45, '#cd6d14')}
      {cyl(0, 0.495, 0, 0.151, 0.068, '#fff1c5')}
      {box(-0.065, 0.265, 0.13, 0.024, 0.34, 0.013, '#ffd989')}
      <mesh position={[0.145, 0.26, 0]}>
        <torusGeometry args={[0.114, 0.026, 6, 12]} />
        <meshStandardMaterial color="#eacba0" />
      </mesh>
    </>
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
function Table({
  x,
  z,
  corner = false,
}: {
  x: number
  z: number
  corner?: boolean
}) {
  return (
    <group position={[x, 0, z]}>
      {cyl(0, 0.12, 0, 0.63, 0.16, trim)}
      {cyl(0, 0.78, 0, 0.18, 1.38, oak)}
      {cyl(0, 1.42, 0, 1.21, 0.16, gold)}
      {cyl(0, 1.52, 0, 1.26, 0.15, '#975335')}
      <group position-y={1.6}>
        <Candle />
      </group>
      <group position={[0.55, 1.6, 0.35]}>
        <Pint />
      </group>
      {row(corner ? 1 : 3, (i) => (
        <group rotation-y={i * 2.094 + 0.42}>
          <group position-z={1.67}>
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
            {box(0, 1.08, 0, 0.97, 0.15, 0.97, red, 0.07)}
            {row(4, (j) =>
              box((j - 1.5) * 0.285, 1.51, 0.41, 0.095, 1.07, 0.11, oak),
            )}
            {box(0, 2, 0.41, 1.1, 0.22, 0.17, oak)}
          </group>
        </group>
      ))}
    </group>
  )
}
function Lights({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 4.62, z]}>
      {cyl(0, 0.73, 0, 0.028, 1.45, trim)}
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
          {(count === 5 || i > 0) && (
            <group position-x={count === 3 ? -0.35 : 0}>
              {cyl(0, 0.74, 1.66, 0.43, 0.12, gold)}
              {cyl(0, 0.7, 1.66, 0.119, 1.4, trim)}
              {cyl(0, 0.09, 1.66, 0.49, 0.15, trim)}
              {cyl(0, 1.33, 1.66, 0.52, 0.11, gold)}
              {cyl(0, 1.47, 1.66, 0.5, 0.186, red)}
            </group>
          )}
        </group>
      ))}
      {box(0, 0.38, 0.79, w, 0.07, 0.07, gold)}
      {box(0, 2, 0, w + 0.24, 0.14, 1.55, gold)}
      {box(0, 2.15, 0, w + 0.28, 0.23, 1.62, '#984f2c', 0.08)}
      <group position={[-2.41, 2.27, 0]}>
        <Pint />
      </group>
      <group position={[1.4, 2.27, 0.18]}>
        <Pint />
      </group>
    </>
  )
}
function Bar() {
  return (
    <>
      <group position={[6, 0, -6]}>
        <Counter count={5} />
      </group>
      <group position={[11.952, 0, -3.65]} rotation-y={-Math.PI / 2}>
        <Counter count={3} />
      </group>
      <group position={[5, 2.26, -6]}>
        {row(3, (i) => (
          <group position-x={(i - 1) * 0.44}>
            {cyl(0, 0.42, 0, 0.091, 0.84, gold)}
            {box(0, 0.8, 0.13, 0.17, 0.17, 0.39, gold)}
            {cyl(0, 0.98, 0.23, 0.07, 0.34, trim)}
            {ball(0, 1.17, 0.23, 0.095, 0.12, 0.095, i === 1 ? red : pine)}
          </group>
        ))}
      </group>
      <Lights x={2.4} z={-6} />
      <Lights x={6} z={-6} />
      <Lights x={9.6} z={-6} />
      <pointLight
        position={[6, 4, -6]}
        intensity={22}
        color="#ffae56"
        distance={10}
      />
    </>
  )
}
function Bottles() {
  return (
    <group position={[7, 0, 0.38]}>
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
  const wall = useRef<Group>(null!)
  useFrame(({ camera }) => {
    const m = camera.matrixWorld.elements
    wall.current.visible = m[8] * Math.sin(yaw) + m[10] * Math.cos(yaw) > -0.02
  })
  return (
    <group ref={wall} position={[x, 0, z]} rotation-y={yaw}>
      <StaticParts>
        {box(0, 3, 0, w, 6, 0.32, pine)}
        {box(0, 0.92, 0.16, w, 1.84, 0.22, oak)}
        {row(Math.floor(w), (i) =>
          box(i - (Math.floor(w) - 1) / 2, 0.96, 0.28, 0.85, 1.44, 0.06, trim),
        )}
        {box(0, 1.89, 0.25, w, 0.18, 0.35, trim)}
        {box(0, 5.95, 0.1, w + 0.18, 0.32, 0.6, trim)}
        {box(0, 5.74, 0.24, w, 0.07, 0.22, gold)}
        {children}
      </StaticParts>
    </group>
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
// Bake diffuse pools into one transparent layer rather than adding lights per chair.
const floorLight = paint(1040, 640, (c) => {
  c.fillStyle = '#13090a66'
  c.fillRect(0, 0, 1040, 640)
  for (const [x, z, r] of [
    [-8, 2.6, 3.7],
    [-9, -6, 4.3],
    [-3.55, -5, 3],
    [6, -6, 6],
    [9, 2, 3.9],
    [0, 2, 6],
  ]) {
    const u = (x + 12) * 40,
      v = (z + 10) * 40
    const g = c.createRadialGradient(u, v, 0, u, v, r * 40)
    g.addColorStop(0, '#ffad4b42')
    g.addColorStop(1, '#ff962400')
    c.fillStyle = g
    c.fillRect(0, 0, 1040, 640)
  }
})
export function PubRoom() {
  return (
    <>
      <StaticParts>
        {box(1, -0.36, -2, 26.4, 0.58, 16.4, trim, 0.17)}
        {box(1, -0.17, -2, 26.45, 0.065, 16.45, gold)}
        {row(32, (j) => (
          <group position-z={-9.75 + j * 0.5}>
            {row(5, (i) => {
              const a = i === 0 ? 0 : i * 5.5 - (j % 3) * 1.26,
                b = i === 4 ? 26 : (i + 1) * 5.5 - (j % 3) * 1.26
              return box(
                -12 + (a + b) / 2,
                -0.04,
                0,
                b - a - 0.017,
                0.1,
                0.486,
                ['#693921', '#75442b', '#613524', '#80482d', '#703c26'][
                  (i + j * 3) % 5
                ],
              )
            })}
          </group>
        ))}
        <mesh rotation-x={-Math.PI / 2} position={[1, 0.018, -2]}>
          <planeGeometry args={[26, 16]} />
          <meshBasicMaterial map={floorLight} transparent depthWrite={false} />
        </mesh>
        <Bar />
        <Table x={-7.96} z={2.58} />
        <Table x={-3.55} z={-5.05} />
        <Table x={8} z={2.4} />
        <group position={[-9, 0, -7.9]}>
          {box(0, 0.51, 0, 4.8, 1, 1.6, oak)}
          {box(0, 1, 0, 4.8, 0.28, 1.6, red, 0.12)}
          {row(8, (i) =>
            box((i - 3.5) * 0.6, 1.88, -0.65, 0.596, 1.82, 0.47, red, 0.17),
          )}
          {box(-1.91, 1, 1.25, 1.07, 2, 3, red, 0.15)}
        </group>
        <Table x={-8.8} z={-5.8} corner />
        <Lights x={-8} z={2.55} />
        <Lights x={-8.8} z={-6} />
        <pointLight
          position={[-8, 4, 1]}
          intensity={13}
          distance={7}
          color="#ffb659"
        />
      </StaticParts>
      <Wall x={1} z={-10} w={26} yaw={0}>
        <group position-x={-9.8}>
          <WindowBay />
        </group>
        <group position={[-4, 3.75, 0.175]}>
          <Panel map={brick} w={6.8} h={3.49} />
        </group>
        <group position={[-4, 4, 0.25]}>
          <Panel map={sign} w={6.1} h={1.145} />
        </group>
        <group position-x={-0.1}>
          <Lamp />
        </group>
        <group position={[0.93, 3.74, 0.28]}>
          <Panel map={board} w={1.6} h={2} />
        </group>
        <Bottles />
      </Wall>
      <Wall x={-12} z={-2} w={16} yaw={Math.PI / 2}>
        {row(2, (i) => (
          <group position-x={i ? 4 : -4}>
            <WindowBay />
          </group>
        ))}
        <Lamp />
      </Wall>
      <Wall x={14} z={-2} w={16} yaw={-Math.PI / 2}>
        <group position-x={-4}>
          <WindowBay />
        </group>
        <Lamp />
        <group position={[4, 3.65, 0.27]}>
          <Panel map={dart} w={2.64} h={2.64} />
        </group>
      </Wall>
    </>
  )
}
