import { StaticParts } from './StaticParts'
import { Neighbours } from './Neighbours'
import { Traffic } from './Traffic'
import { Dundas } from './Dundas'
import { roadBlocks, bookBlocks, bookHeight } from 'virtual:exterior'
import { MaiTea } from './MaiTea'
import { Suspense } from 'react'
import { BakedBlocks } from './Blocks'
import { District } from './District'
import { lots, streetLamp } from './block'
import { box, ball, cyl, glow, row, paint, paving, glass } from './parts'
import { Model } from './SceneProps'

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
  return (
    <>
      <mesh position={[0, -0.07, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[247.68, 285.6]} />
        <meshStandardMaterial map={paving} color="#827d77" />
      </mesh>
      {box(0, -0.085, 12.8, 247.68, 0.06, 9.8, '#323339')}
      <BakedBlocks batches={roadBlocks} />
      <group userData={{ noLanding: true }}>
        <Lamp />
        <Dundas />
      </group>
    </>
  )
}

const trim = '#922d39'
const bookSign = paint(512, 64, (c) => {
  c.fillStyle = trim
  c.fillRect(0, 0, 512, 64)
  c.fillStyle = '#f2ca91'
  c.font = 'bold 34px Georgia'
  c.textAlign = 'center'
  c.fillText('SECOND HAND BOOKS', 256, 44, 470)
})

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

function Bookshop() {
  const wall = '#d9c4a1',
    h = bookHeight
  return (
    <>
      {box(0, h / 2, 0, 12, h, 7, wall)}
      <mesh position={[0, h / 2, 3.51]}>
        <planeGeometry args={[12, h]} />
        <meshStandardMaterial map={limestone} />
      </mesh>
      {box(0, h, 0, 12.43, 0.31, 7.4, '#e5cda8')}
      {box(0, h + 0.17, 0, 12.12, 0.11, 7.13, iron)}
      {box(-3, h + 0.58, -1, 2.3, 0.84, 1.7, '#5a554b')}
      {box(-3, h + 1, -1, 2.48, 0.11, 1.82, iron)}
      <BakedBlocks batches={bookBlocks} />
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
      <mesh position={[-2.1, 3.32, 3.8]}>
        <planeGeometry args={[6.4, 0.8]} />
        <meshBasicMaterial map={bookSign} />
      </mesh>
    </>
  )
}

export function Street() {
  return (
    <>
      <District />
      <Road />
      <Traffic />
      <Neighbours />
      {/* The pub's neighboring storefronts stay visible at every heading. */}
      {lots.map((lot) => (
        <group key={lot.x} position={[lot.x, 0, lot.z]}>
          {'url' in lot ? (
            <Suspense fallback={null}>
              <group scale={lot.scale}>
                <Model url={lot.url} />
              </group>
            </Suspense>
          ) : lot.building === 'tea' ? (
            <MaiTea />
          ) : (
            <StaticParts>
              <Bookshop />
            </StaticParts>
          )}
        </group>
      ))}
    </>
  )
}
