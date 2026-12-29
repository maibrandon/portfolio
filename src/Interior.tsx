import { seatFacing } from './barTrip'
import { ServingGlass } from './ServingGlass'
import { Tracy } from './Tracy'
import { Carl } from './Carl'
import { PubLife } from './PubLife'
import { Lily, Marshall, Robin } from './BoothFriends'
import { useBoothWalk } from './useBoothWalk'
import { FriendModel, FriendLegs } from './FriendModel'
import { StaticParts } from './StaticParts'
import { memo, useState, useEffect } from 'react'
import { Html } from '@react-three/drei'
import { PubRoom, Chair, Candle } from './PubRoom'
import { box, ball, cyl, row, paint } from './parts'
import { people, type Person } from './world'

const wood = '#5e2f22',
  brass = '#d59137'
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
      {cyl(0, 0.86, 2.65, 0.32, 1.72, wood)}
      {cyl(0, 1.65, 2.65, 1.88, 0.19, brass)}
      {cyl(0, 1.78, 2.65, 1.92, 0.19, '#a65629')}
      <mesh rotation-x={-Math.PI / 2} position={[0, 1.879, 2.65]} receiveShadow>
        <circleGeometry args={[1.903, 48]} />
        <meshStandardMaterial map={tabletop} roughness={0.63} />
      </mesh>
      <group position={[0, 1.88, 2.65]}>
        <Candle />
      </group>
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
function Figure({ p }: { p: Person }) {
  const barney = p.name === 'Barney'
  const pants = barney
    ? '#35353e'
    : p.name === 'Ted'
      ? '#354963'
      : p.name === 'Lily'
        ? '#342636'
        : '#292936'
  const size = p.name === 'Marshall' ? 1.72 : p.name === 'Lily' ? 1.48 : 1.57
  return (
    <group name="figure" position-y={-0.4 * size} scale={size}>
      <group name="hips" rotation-y={seatYaw(p) + Math.PI + p.x * 0.285}>
        <group name="shins" position-z={0.67}>
          <FriendLegs barney={barney} pants={pants} />
        </group>
        <group name="thighs">
          {row(2, (i) => (
            <group position-x={i ? 0.143 : -0.143} rotation-x={Math.PI / 2}>
              {ball(0, 0.67, -0.53, 0.124, 0.124, 0.124, pants)}
              {cyl(0, 0.334, -0.53, 0.124, 0.67, pants)}
            </group>
          ))}
        </group>
      </group>
      {p.name === 'Lily' ? (
        <Lily />
      ) : p.name === 'Robin' ? (
        <Robin />
      ) : p.name === 'Marshall' ? (
        <Marshall />
      ) : (
        <FriendModel barney={barney} seated />
      )}
    </group>
  )
}
function seatYaw(p: Person) {
  return seatFacing(p) - Math.PI
}
function Guest({
  p,
  go,
  hover,
  setHover,
}: {
  hover: boolean
  setHover: (p: Person | null) => void
  p: Person
  go: (s: string) => void
}) {
  return (
    <group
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
      <Tracy />
      {people.map((p) => (
        <group
          key={p.name}
          name={'drink-' + p.name}
          position={[
            Math.sin(seatYaw(p)) * 1.36,
            1.88,
            2.65 + Math.cos(seatYaw(p)) * 1.28,
          ]}
        >
          <ServingGlass />
        </group>
      ))}
      {people.map((p) => (
        <group
          key={p.name}
          name={'chair-' + p.name}
          position={[p.x, 0.08, p.z]}
          rotation-y={seatYaw(p)}
          scale={[1.43, 0.875, 1.35]}
        >
          <StaticParts>
            <Chair />
          </StaticParts>
        </group>
      ))}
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
  const root = useBoothWalk(paused || !!hover)
  useEffect(() => {
    if (paused) setHover(null)
  }, [paused])
  return (
    <group ref={root}>
      <Scenery />
      {people.map((p) => (
        <Guest
          key={p.name}
          p={p}
          go={go}
          hover={hover === p}
          setHover={paused ? () => {} : setHover}
        />
      ))}
    </group>
  )
}
