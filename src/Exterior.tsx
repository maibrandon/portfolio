import { PubVisit } from './Neighbours'
import { Vector3, type Group } from 'three'
import { useRef, useState, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Street } from './Street'
import { doorLight } from './parts'
import { box, ball, cyl, glow, row, sign, glass, brick, neon } from './parts'
const green = '#193e32',
  iron = '#18241f',
  gold = '#a17c42',
  stone = '#65564a',
  oak = '#40251b'

function Window({
  x,
  y,
  w,
  h,
  lit = true,
}: {
  x: number
  y: number
  w: number
  h: number
  lit?: boolean
}) {
  const cols = Math.ceil(w / 0.54)
  return (
    <group position={[x, y, 0.06]}>
      {box(0, 0, 0, w + 0.16, h + 0.18, 0.16, iron)}
      <mesh position-z={0.09}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={glass} color={lit ? '#ffefd9' : '#514e4c'} />
      </mesh>
      {row(cols - 1, (i) =>
        box(((i + 1) * w) / cols - w / 2, 0, 0.105, 0.041, h, 0.05, iron),
      )}
      {row(3, (i) => box(0, ((i - 1) * h) / 4, 0.11, w, 0.041, 0.06, iron))}
      {row(2, (i) =>
        box(
          0,
          (i - 0.5) * (h + 0.19),
          0.08,
          w + 0.32,
          0.125,
          0.32,
          stone,
          0.02,
        ),
      )}
    </group>
  )
}
function Lantern({ x }: { x: number }) {
  return (
    <group position={[x, 2.56, 3.47]}>
      {box(0, 0, -0.19, 0.17, 0.65, 0.35, iron)}
      {cyl(0, 0, 0, 0.135, 0.36, '!#fff2bb')}
      {row(2, (i) => cyl(0, (i - 0.5) * 0.39, 0, 0.166, 0.066, gold))}
      {row(4, (i) =>
        box(i % 2 ? 0.1 : -0.1, 0, i < 2 ? 0.1 : -0.1, 0.023, 0.4, 0.023, iron),
      )}
      {ball(0, 0.25, 0, 0.18, 0.095, 0.18, iron)}
      {ball(0, 0.35, 0, 0.05, 0.08, 0.05, gold)}
      {glow(0, 0, 0.19, 1.75)}
      <pointLight
        position={[0, 0, 0.12]}
        intensity={2.6}
        color="#ffbb6b"
        distance={3.6}
      />
    </group>
  )
}
function Railing() {
  return (
    <group position={[-1.04, 0, 4.23]}>
      {row(2, (i) =>
        box(0, i ? 1.23 : 0.17, 0, 3.35, 0.084, 0.105, iron, 0.025),
      )}
      {row(14, (i) => cyl((i - 6.5) * 0.219, 0.7, 0, 0.023, 1.05, iron))}
      {row(2, (i) => (
        <group position-x={(i - 0.5) * 3.27}>
          {box(0, 0.69, 0, 0.135, 1.38, 0.135, green)}
          {box(0, 0.12, 0, 0.21, 0.24, 0.21, iron)}
          {box(0, 1.34, 0, 0.18, 0.07, 0.18, gold)}
          {ball(0, 1.45, 0, 0.085, 0.085, 0.085, iron)}
        </group>
      ))}
    </group>
  )
}
function Stoop() {
  return (
    <group position={[4.34, 0, 3]}>
      {box(0, 4.7, 0.07, 2.07, 3.1, 0.18, oak)}
      <group position-z={0.18}>
        <Window x={0} y={5.12} w={1.45} h={1.65} lit={false} />
      </group>
      {row(12, (i) => (
        <group position={[0, i * 0.265, 3.55 - i * 0.296]}>
          {box(
            0,
            0.125 - i * 0.1325,
            0,
            2.26,
            0.25 + i * 0.265,
            0.33,
            '#413938',
          )}
          {box(0, 0.253, 0.02, 2.31, 0.043, 0.36, stone)}
        </group>
      ))}
      {row(2, (i) => (
        <group position-x={i ? 1.25 : -1.25}>
          <group position={[0, 1.7, 1.94]} rotation-x={0.73}>
            {box(0, 0, 0, 0.32, 1, 4.84, '#493e34')}
            {box(0, 0.51, 0, 0.38, 0.12, 4.96, stone, 0.04)}
          </group>
          {box(0, 0.65, 3.65, 0.46, 1.3, 0.46, '#443b35')}
          {row(3, (j) =>
            box(0, [0.17, 1, 1.29][j], 3.65, 0.55, 0.12, 0.55, stone, 0.02),
          )}
          {ball(0, 1.5, 3.65, 0.19, 0.19, 0.19, stone)}
        </group>
      ))}
    </group>
  )
}
type Aura = RefObject<HTMLDivElement | null>
type ExteriorProps = { enter: () => void; aura: Aura }

// Keep the glints in the existing DOM tree through scene changes.
export function DoorGlints({ aura }: { aura: Aura }) {
  return (
    <div ref={aura} aria-hidden className="door-aura">
      {[
        [2, 8, 17],
        [95, 2, 10],
        [103, 34, 15],
        [-5, 49, 9],
        [18, 73, 14],
        [98, 89, 10],
        [6, 98, 8],
      ].map(([x, y, size], i) => (
        <i
          key={i}
          style={{
            left: x + '%',
            top: y + '%',
            fontSize: size,
            animationDelay: -i * 0.87 + 's',
          }}
        >
          ✦
        </i>
      ))}
    </div>
  )
}

function Storefront({ enter, aura }: ExteriorProps) {
  const [hot, setHot] = useState(false)
  const anchor = useRef<Group>(null)
  const [point] = useState(() => new Vector3())
  useFrame(({ camera, size }) => {
    const el = aura.current
    if (!el || !anchor.current) return
    camera.updateMatrixWorld()
    anchor.current.getWorldPosition(point).project(camera)
    const x = ((1 + point.x) * size.width) / 2
    const y = ((1 - point.y) * size.height) / 2
    el.style.transform = `translate(${x}px,${y}px) translate(-50%, -50%) scale(${camera.zoom * 0.01})`
    el.style.opacity = String(
      Math.max(0, Math.min(1, (camera.matrixWorld.elements[10] - 0.68) * 4)),
    )
    el.classList.toggle('lit', hot)
  })
  return (
    <>
      {box(0, 1.83, 3, 5.85, 3.65, 0.16, '#382b28')}
      {row(2, (i) => box((i - 0.5) * 5.65, 1.9, 3.16, 0.23, 3.8, 0.32, green))}
      {box(0, 3.86, 3.21, 5.93, 0.21, 0.52, iron)}
      {box(0, 3.18, 3.19, 4.74, 0.95, 0.18, gold, 0.05)}
      <mesh position={[0, 3.18, 3.29]}>
        <planeGeometry args={[4.68, 0.89]} />
        <meshBasicMaterial map={sign} />
      </mesh>
      {row(3, (i) => (
        <group position={[(i - 1) * 1.67, 3.78, 3.59]}>
          {box(0, 0.04, -0.26, 0.049, 0.049, 0.56, iron)}
          {cyl(0, 0, 0, 0.045, 0.16, iron)}
          <mesh position-y={-0.09}>
            <cylinderGeometry args={[0.055, 0.16, 0.14, 16]} />
            <meshStandardMaterial color={green} />
          </mesh>
          {cyl(0, -0.166, 0, 0.13, 0.023, '!#fff2bc')}
          {glow(0, -0.21, 0.05, 0.74)}
        </group>
      ))}
      <Lantern x={-2.55} />
      <Lantern x={2.55} />
      <group position-z={3.11}>
        <Window x={-0.94} y={1.31} w={2.48} h={1.59} />
      </group>
      <mesh position={[-0.94, 1.52, 3.39]}>
        <planeGeometry args={[1.04, 0.44]} />
        <meshBasicMaterial transparent map={neon} />
      </mesh>
      <Railing />
      <group position={[1.41, 0, 3.15]}>
        <mesh
          position={[0, 1.39, 0.25]}
          onClick={(e) => {
            if (e.ray.direction.z >= -0.15) return
            e.stopPropagation()
            enter()
          }}
          onPointerOver={(e) => {
            if (e.ray.direction.z >= -0.15) return
            setHot(true)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setHot(false)
            document.body.style.cursor = ''
          }}
        >
          <planeGeometry args={[1.86, 2.7]} />
          <meshBasicMaterial
            map={doorLight}
            transparent
            opacity={hot ? 1 : 0.9}
            depthWrite={false}
          />
        </mesh>
        {glow(-0.48, 0.8, 0.46, hot ? 1.32 : 0.82)}
        <group position={[0, 1.39, 0.32]} ref={anchor} />
        {box(0, 1.25, 0, 1.63, 2.52, 0.2, iron)}
        {box(0, 1.26, 0.105, 1.36, 2.35, 0.008, '!#ffcb7a')}
        <PubVisit>
          {box(0, 1.26, 0.12, 1.37, 2.36, 0.1, green)}
          <group position-z={0.17}>
            <Window x={0} y={1.68} w={1.04} h={1.09} />
          </group>
          {row(2, (i) =>
            box(
              (i - 0.5) * 0.55,
              0.58,
              0.18,
              0.45,
              0.61,
              0.075,
              '#245240',
              0.03,
            ),
          )}
          {box(-0.48, 0.75, 0.26, 0.095, 0.3, 0.12, gold, 0.025)}
          {ball(-0.48, 0.8, 0.36, 0.071, 0.071, 0.071, '#e8bd70')}
        </PubVisit>
        {box(0, 0.11, 0.57, 1.9, 0.18, 1.07, stone, 0.03)}
        <pointLight
          position={[0, 1.12, 1.2]}
          intensity={3.3}
          distance={4}
          color="#ffb05d"
        />
      </group>
    </>
  )
}
function RearWall() {
  return (
    <group position-z={-3} rotation-y={Math.PI}>
      <mesh position-y={3.55} receiveShadow>
        <planeGeometry args={[12, 7.1]} />
        <meshStandardMaterial map={brick} />
      </mesh>
      {row(4, (i) => (
        <Window x={(i - 1.5) * 2.74} y={5.36} w={1.28} h={1.89} lit={i === 1} />
      ))}
      {box(0, 3.75, 0.04, 12, 0.13, 0.18, stone)}
      {box(0, 0.27, 0.04, 12, 0.48, 0.16, stone)}
      {row(2, (i) => (
        <Window x={-4.15 + 2.72 * i} y={1.96} w={1.62} h={1.32} lit={i === 0} />
      ))}
      <group position={[1.38, 0, 0.13]}>
        {box(0, 1.43, 0, 1.84, 2.86, 0.19, iron)}
        {box(0, 1.4, 0.12, 1.55, 2.64, 0.14, green)}
        {row(5, (i) =>
          box((i - 2) * 0.29, 1.38, 0.193, 0.022, 2.49, 0.02, iron),
        )}
        {box(0, 2.08, 0.2, 1.18, 0.56, 0.06, iron)}
        {row(3, (i) =>
          box((i - 1) * 0.36, 2.08, 0.24, 0.32, 0.43, 0.02, '!#ffcf80'),
        )}
        {ball(0.55, 1.14, 0.27, 0.075, 0.075, 0.075, gold)}
        {box(0, 0.1, 0.38, 2.1, 0.2, 0.82, stone, 0.04)}
        {box(0, 3.24, 0.28, 2.3, 0.13, 0.95, iron)}
        {cyl(0, 3.05, 0.46, 0.17, 0.22, '!#ffe098')}
        {glow(0, 3, 0.64, 1.6)}
        <pointLight
          position={[0, 2.8, 0.94]}
          color="#ffb454"
          intensity={6}
          distance={4.5}
        />
      </group>
      <group position={[4.12, 0, 0.5]}>
        {box(0, 4.05, 0, 3, 0.14, 1.06, iron)}
        {row(12, (i) =>
          box((i - 5.5) * 0.26, 4.57, 0.51, 0.042, 1, 0.042, iron),
        )}
        {box(0, 5.08, 0.51, 3.06, 0.07, 0.07, iron)}
        {row(2, (i) =>
          box(i ? 0.42 : -0.42, 2.2, 0.56, 0.07, 3.78, 0.07, iron),
        )}
        {row(11, (i) =>
          box(0, 0.48 + i * 0.34, 0.56, 0.83, 0.052, 0.075, iron),
        )}
      </group>
    </group>
  )
}

export function Exterior({ enter, aura }: ExteriorProps) {
  return (
    <>
      <Street />
      {box(0, -0.42, 1.8, 13, 0.73, 12, '#322c26', 0.12)}
      {row(40, (i) =>
        box(
          ((i % 10) - 4.5) * 1.29,
          0,
          3.56 + Math.floor(i / 10) * 1.19,
          1.277,
          0.105,
          1.17,
          ['#897663', '#786958', '#81725f'][i % 3],
          0.018,
        ),
      )}
      {box(0, 3.55, 0, 11.98, 7.1, 5.98, iron)}
      <mesh position={[0, 3.55, 3]} receiveShadow>
        <planeGeometry args={[12, 7.1]} />
        <meshStandardMaterial map={brick} />
      </mesh>
      <RearWall />
      {row(2, (side) => (
        <group
          position-x={side ? 6 : -6}
          rotation-y={side ? Math.PI / 2 : -Math.PI / 2}
        >
          <mesh position-y={3.55}>
            <planeGeometry args={[6, 7.1]} />
            <meshStandardMaterial map={brick} />
          </mesh>
          {row(3, (i) => (
            <Window
              x={(i - 1) * 1.89}
              y={5.43}
              w={1.14}
              h={1.9}
              lit={i === 0}
            />
          ))}
          {row(2, (i) => (
            <Window
              x={i ? 1.35 : -1.35}
              y={1.94}
              w={1.5}
              h={1.4}
              lit={i === side}
            />
          ))}
          {box(0, 3.75, 0.04, 6, 0.13, 0.18, stone)}
          {box(0, 0.27, 0.04, 6, 0.48, 0.16, stone)}
        </group>
      ))}
      {row(4, (i) => (
        <group position-z={3}>
          <Window
            x={-4.38 + i * 2.21}
            y={5.46}
            w={1.28}
            h={1.9}
            lit={i === 0}
          />
        </group>
      ))}
      {box(0, 7.15, 0, 12.36, 0.28, 6.38, '#403832', 0.045)}
      {box(0, 7.31, 0, 12.58, 0.12, 6.63, iron)}
      {box(-3.4, 7.76, -1.1, 0.82, 1.15, 0.9, '#623c32')}
      {box(-3.4, 8.36, -1.1, 1, 0.13, 1.08, stone)}
      <group position={[-4.45, 0, 4]}>
        {box(0, 1.94, -0.51, 3.08, 3.88, 1.02, green)}
        <Window x={0} y={1.64} w={2.43} h={2.11} />
        {box(0, 3.62, 0, 3.23, 0.24, 0.56, iron)}
        {row(8, (i) =>
          box(
            (i - 3.5) * 0.34,
            3.19,
            0.1,
            0.28,
            0.42,
            0.06,
            ['#943a28', '#c48446', '#3a6253', '#764139'][i % 4],
          ),
        )}
      </group>
      <Storefront enter={enter} aura={aura} />
      <Stoop />
      <pointLight
        position={[-2.5, 2, 5.4]}
        intensity={6}
        distance={5}
        color="#ffba70"
      />
    </>
  )
}
