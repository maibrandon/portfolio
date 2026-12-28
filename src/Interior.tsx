import { Carl } from './Carl'
import { PubLife } from './PubLife'
import { Lily, Marshall, Robin } from './BoothFriends'
import { useBoothWalk } from './useBoothWalk'
import { FriendModel, FriendLegs } from './FriendModel'
import { StaticParts } from './StaticParts'
import { memo, useState, useEffect } from 'react'
import { Html } from '@react-three/drei'
import { PubRoom, Pint, Candle } from './PubRoom'
import { box, ball, cyl, row, paint } from './parts'
import { people, type Person } from './world'

const wood = '#5e2f22',
  brass = '#d59137',
  leather = '#a91929'
const tabletop = paint(512, 512, (c) => {
  c.fillStyle = '#99502c'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 450; i++) {
    c.strokeStyle = i % 3 ? '#4a231019' : '#ffc78226'
    c.beginPath()
    c.moveTo(0, i * 1.2)
    c.bezierCurveTo(
      140,
      i * 1.2 + Math.sin(i * 0.14) * 12,
      280,
      i * 1.2 + Math.sin(i * 0.2) * 7,
      512,
      i * 1.2,
    )
    c.stroke()
  }
  for (let i = 1; i < 6; i++) {
    c.fillStyle = '#5d2b1899'
    c.fillRect(0, i * 86, 512, 2)
  }
  for (const radius of [242, 246]) {
    c.beginPath()
    c.arc(256, 256, radius, 0, Math.PI * 2)
    c.strokeStyle = '#edb96d'
    c.lineWidth = 2
    c.stroke()
  }
})
function Furniture() {
  return (
    <>
      {box(0, 0.46, 0, 7, 0.92, 1.65, wood, 0.1)}
      {box(0, 0.94, 0, 7, 0.28, 1.65, leather, 0.13)}
      {row(14, (i) =>
        box((i - 6.5) * 0.5, 1.38, -0.72, 0.51, 1.92, 0.47, leather, 0.17),
      )}
      {row(2, (i) => (
        <group position={[(i - 0.5) * 7.25, 0, 1.31]}>
          {box(0, 0.5, 0, 1.42, 1, 4, wood, 0.12)}
          {box(0, 0.99, 0, 1.42, 0.29, 4, leather, 0.14)}
          {box(i ? 0.68 : -0.68, 1.43, 0, 0.32, 1.9, 4, leather, 0.15)}
        </group>
      ))}
      {cyl(0, 0.86, 2.04, 0.32, 1.72, wood)}
      {cyl(0, 1.65, 2.04, 1.88, 0.19, brass)}
      {cyl(0, 1.78, 2.04, 1.92, 0.19, '#a65629')}
      <mesh rotation-x={-Math.PI / 2} position={[0, 1.879, 2.04]} receiveShadow>
        <circleGeometry args={[1.903, 48]} />
        <meshStandardMaterial map={tabletop} roughness={0.63} />
      </mesh>
      {row(5, (i) => (
        <group
          position={[
            Math.sin((i - 2) * 0.99 + 0.19) * 1.36,
            1.88,
            2.04 - Math.cos((i - 2) * 0.99 + 0.19) * 1.28,
          ]}
          rotation-y={i * 1.3}
        >
          <Pint />
        </group>
      ))}
      <group position={[0, 1.88, 2.04]}>
        <Candle />
      </group>
      {row(14, (i) =>
        ball((i - 6.5) * 0.5, 1.97, -0.47, 0.04, 0.04, 0.04, '#6c1320'),
      )}
      {row(2, (i) => (
        <group position-x={i ? 4.31 : -4.31}>
          {box(0, 1.11, 1.31, 0.39, 2.22, 4.1, wood, 0.09)}
          {box(0, 2.24, 1.31, 0.43, 0.07, 4.12, brass)}
          {row(7, (j) =>
            ball(
              i ? -0.21 : 0.21,
              1.92,
              j * 0.55 - 0.32,
              0.06,
              0.05,
              0.05,
              brass,
            ),
          )}
        </group>
      ))}
      {box(0, 0.034, 1.75, 9.8, 0.04, 6.65, '#7e2922')}
      {box(0, 0.058, 1.75, 9.51, 0.02, 6.39, '#ca8e4c')}
      {box(0, 0.072, 1.75, 9.41, 0.01, 6.29, '#692221')}
      {row(38, (i) => (
        <group position={[(i - 18.5) * 0.235, 0.083, 4.67]} rotation-y={0.785}>
          {box(0, 0, 0, 0.12, 0.01, 0.12, '#ce9455')}
        </group>
      ))}
    </>
  )
}
function SeatedLegs({ pants, turn = 0 }: { pants: string; turn?: number }) {
  return (
    <group rotation-y={turn}>
      <StaticParts>
        {row(2, (i) => (
          <group position-x={i ? 0.142 : -0.142}>
            <group rotation-x={Math.PI / 2}>
              {cyl(0, 0.335, -0.54, 0.125, 0.67, pants)}
            </group>
            {ball(0, 0.54, 0.67, 0.126, 0.126, 0.126, pants)}
            {cyl(0, 0.305, 0.67, 0.124, 0.47, pants)}
            {ball(0, 0.064, 0.724, 0.135, 0.1, 0.204, '#31231e')}
          </group>
        ))}
      </StaticParts>
    </group>
  )
}
function Figure({ p }: { p: Person }) {
  if (p.name === 'Barney' || p.name === 'Ted')
    return (
      <group name="figure" position-y={-0.625} scale={1.57}>
        <group name="hips" rotation-y={p.name === 'Barney' ? -0.48 : 0.5}>
          <group name="shins" position-z={0.67}>
            <FriendLegs barney={p.name === 'Barney'} />
          </group>
          <group name="thighs">
            {row(2, (i) => (
              <group position-x={i ? 0.143 : -0.143} rotation-x={Math.PI / 2}>
                {ball(
                  0,
                  0.67,
                  -0.53,
                  0.124,
                  0.124,
                  0.124,
                  p.name === 'Barney' ? '#35353e' : '#354963',
                )}
                {cyl(
                  0,
                  0.334,
                  -0.53,
                  0.124,
                  0.67,
                  p.name === 'Barney' ? '#35353e' : '#354963',
                )}
              </group>
            ))}
          </group>
        </group>
        <FriendModel barney={p.name === 'Barney'} seated />
      </group>
    )
  if (p.name === 'Lily')
    return (
      <group position-y={-0.59} scale={1.48}>
        <SeatedLegs turn={-0.41} pants="#342636" />
        <Lily />
      </group>
    )
  if (p.name === 'Marshall')
    return (
      <group position-y={-0.68} scale={[1.7, 1.74, 1.63]}>
        <SeatedLegs pants="#292936" />
        <Marshall />
      </group>
    )
  return (
    <group position-y={-0.62} scale={1.56}>
      <SeatedLegs turn={0.41} pants="#232531" />
      <Robin />
    </group>
  )
}
function Guest({
  p,
  go,
  paused,
  hover,
  setHover,
}: {
  hover: boolean
  setHover: (p: Person | null) => void
  p: Person
  go: (s: string) => void
  paused: boolean
}) {
  const root = useBoothWalk(p, paused)
  return (
    <group
      ref={root}
      name={'guest-' + p.section}
      position={[p.x, 1.09, p.z]}
      rotation-y={-p.x * 0.285}
      scale={hover ? 1.055 : 1}
      onPointerOver={(e) => {
        if (e.pointerType === 'touch') return
        e.stopPropagation()
        setHover(p)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHover(null)
        document.body.style.cursor = ''
      }}
      onClick={(e) => {
        e.stopPropagation()
        setHover(null)
        if (e.delta < 5) go(p.section)
      }}
    >
      <Figure p={p} />
      {hover && (
        <Html center position={[0, 3.14, 0]} style={{ pointerEvents: 'none' }}>
          <div className="label">
            {p.name} · {p.section}
          </div>
        </Html>
      )}
    </group>
  )
}
const Scenery = memo(function Scenery() {
  return (
    <>
      <PubRoom />
      <Carl />
      <PubLife />
      <pointLight
        position={[0, 3.5, 3.7]}
        color="#ffcf93"
        intensity={9}
        distance={8}
      />
      <StaticParts>
        <Furniture />
      </StaticParts>
    </>
  )
})
export function Interior({
  go,
  paused,
}: {
  go: (s: string) => void
  paused: boolean
}) {
  const [hover, setHover] = useState<Person | null>(null)
  useEffect(() => {
    if (paused) setHover(null)
  }, [paused])
  return (
    <>
      <Scenery />
      {people.map((p) => (
        <Guest
          key={p.name}
          p={p}
          go={go}
          paused={paused || hover?.name === 'Ted' || hover?.name === 'Barney'}
          hover={hover === p}
          setHover={paused ? () => {} : setHover}
        />
      ))}
    </>
  )
}
