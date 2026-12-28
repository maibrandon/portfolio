import type { ReactNode } from 'react'
import type { Texture } from 'three'
import { Features } from './FriendModel'
import { StaticParts } from './StaticParts'
import { ball, cyl, row } from './parts'
import { coat, fabric } from './tailoring'

type Look = {
  skin: string
  hair: string
  sleeve: string
  map: Texture
  turn: number
  children: ReactNode
  arm?: number
}

function SeatedTop({
  skin,
  hair,
  sleeve,
  map,
  turn,
  children,
  arm = -0.8,
}: Look) {
  return (
    <>
      <mesh geometry={coat} castShadow receiveShadow>
        <meshStandardMaterial
          map={map}
          emissiveMap={map}
          emissive="#fff4e8"
          emissiveIntensity={0.3}
        />
      </mesh>
      {row(2, (i) => (
        <group
          name={i ? 'rightSleeve' : 'leftSleeve'}
          position={[i ? 0.305 : -0.305, 1.126, 0]}
          rotation={[arm, 0, i ? 0.11 : -0.11]}
        >
          {ball(0, -0.207, 0, 0.115, 0.316, 0.123, sleeve)}
          {cyl(0, -0.44, 0, 0.098, 0.074, sleeve)}
          {ball(0, -0.52, 0, 0.094, 0.104, 0.1, skin)}
          {ball(i ? -0.054 : 0.054, -0.51, 0.078, 0.049, 0.057, 0.045, skin)}
        </group>
      ))}
      <group name="neck" position-y={1.573} rotation-y={turn}>
        <StaticParts>
          <Features skin={skin} hair={hair} />
          {children}
        </StaticParts>
      </group>
    </>
  )
}
const plum = '#6b3562'
const cardigan = fabric(plum, (c, patch) => {
  patch('#4c234b', -141, 0, 141, 0, 89, 384, -89, 384)
  patch('#281927', -108, 0, 108, 0, 75, 384, -75, 384)
  patch('#f5c49c', -100, 0, 100, 0, 74, 116, 0, 145, -74, 116)
  c.strokeStyle = '#ffdb86'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(-78, 0)
  c.quadraticCurveTo(-52, 80, 0, 102)
  c.quadraticCurveTo(52, 80, 78, 0)
  c.stroke()
  c.fillStyle = '#ffecaf'
  c.beginPath()
  c.arc(0, 110, 9, 0, Math.PI * 2)
  c.fill()
  for (let i = 0; i < 4; i++) {
    c.fillStyle = '#dcb572'
    c.fillRect(91, 186 + i * 50, 12, 12)
  }
})

export function Lily() {
  const hair = '#913e24'
  return (
    <SeatedTop
      skin="#f5bd94"
      hair={hair}
      sleeve={plum}
      map={cardigan}
      turn={-0.13}
    >
      {ball(0, 0.12, -0.07, 0.427, 0.349, 0.36, hair)}
      {row(9, (i) => {
        const angle = (i - 4) * 0.364
        return (
          <group
            position={[Math.sin(angle) * 0.36, -0.125, -Math.cos(angle) * 0.32]}
            rotation-z={Math.sin(angle) * 0.13}
          >
            {ball(
              0,
              0,
              0,
              0.117,
              0.514 - (i % 3) * 0.024,
              0.136,
              i % 2 ? '#78321d' : '#883c24',
            )}
          </group>
        )
      })}
      <group position={[-0.136, 0.29, 0.216]} rotation-z={0.68}>
        {ball(0, 0, 0, 0.306, 0.14, 0.155, hair)}
        {ball(-0.024, 0.055, 0.122, 0.227, 0.029, 0.031, '#ae5230')}
      </group>
      <group position={[0.249, 0.237, 0.166]} rotation-z={-0.89}>
        {ball(0, 0, 0, 0.226, 0.124, 0.167, hair)}
      </group>
      {row(2, (i) => (
        <group
          position={[i ? 0.355 : -0.355, -0.14, 0.142]}
          rotation-z={i ? 0.11 : -0.11}
        >
          {ball(0, 0, 0, 0.079, 0.399, 0.093, i ? '#994125' : '#a24728')}
          {ball(-0.012, 0.058, 0.077, 0.016, 0.26, 0.017, '#b45b33')}
        </group>
      ))}
    </SeatedTop>
  )
}

const charcoal = '#393641'
const blazer = fabric(charcoal, (c, patch) => {
  patch('#24242e', -116, 0, 116, 0, 0, 284)
  patch('#878697', -92, 0, 92, 0, 0, 179)
  c.save()
  c.clip()
  c.fillStyle = '#444150'
  for (let i = -5; i <= 9; i++) {
    c.fillRect(i * 22, 0, 6, 200)
    c.fillRect(-100, i * 24, 200, 6)
  }
  c.fillStyle = '#cfbeaf'
  for (let i = -5; i <= 9; i++) {
    c.fillRect(i * 22 + 9, 0, 2, 200)
    c.fillRect(-100, i * 24 + 9, 200, 2)
  }
  c.restore()
  patch('#cc8d61', -41, 0, 41, 0, 0, 83)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    patch('#bcb7b7', 35, 0, 87, 9, 76, 98, 11, 62)
    patch('#555260', 98, 0, 145, 60, 111, 76, 139, 99, 0, 292)
    patch('#24232a', 95, 285, 177, 280, 177, 293, 95, 300)
    c.restore()
  }
  c.fillStyle = '#b49866'
  c.beginPath()
  c.arc(0, 306, 7, 0, Math.PI * 2)
  c.fill()
})
export function Marshall() {
  const hair = '#67402b'
  return (
    <SeatedTop
      skin="#eab086"
      hair={hair}
      sleeve={charcoal}
      map={blazer}
      turn={-0.08}
      arm={-1.32}
    >
      {ball(0, 0.122, -0.09, 0.41, 0.345, 0.345, hair)}
      {row(2, (i) => (
        <group position={[i ? 0.343 : -0.343, 0.121, -0.064]}>
          {ball(0, 0, 0, 0.059, 0.19, 0.217, '#59321e')}
        </group>
      ))}
      <group position={[-0.067, 0.322, 0.184]} rotation-z={0.19}>
        {ball(0, 0, 0, 0.306, 0.158, 0.179, hair)}
        {row(4, (i) => (
          <group
            position={[0.007, 0.074 - i * 0.035, 0.118 + i * 0.012]}
            rotation-z={0.03 * i}
          >
            {ball(
              0,
              0,
              0,
              0.243 - i * 0.012,
              0.042,
              0.04,
              i % 2 ? '#74462c' : '#855436',
            )}
          </group>
        ))}
      </group>
      <group position={[0.268, 0.241, 0.157]} rotation-z={-0.89}>
        {ball(0, 0, 0, 0.186, 0.109, 0.151, hair)}
      </group>
    </SeatedTop>
  )
}

const emerald = '#167052'
const knit = fabric(emerald, (c) => {
  c.fillStyle = '#23906a'
  for (let i = -512; i < 512; i += 11) c.fillRect(i, 0, 2, 384)
  c.fillStyle = '#134d3e'
  c.fillRect(-512, 0, 1024, 68)
  c.fillRect(-512, 339, 1024, 45)
  c.fillStyle = '#22815d'
  for (let i = -512; i < 512; i += 9) {
    c.fillRect(i, 0, 4, 59)
    c.fillRect(i, 347, 4, 37)
  }
})
export function Robin() {
  const hair = '#322023'
  return (
    <SeatedTop
      skin="#f2b88b"
      hair={hair}
      sleeve={emerald}
      map={knit}
      turn={0.105}
    >
      {cyl(0, -0.359, 0, 0.257, 0.142, '#165d45')}
      {ball(0, 0.106, -0.097, 0.429, 0.352, 0.374, hair)}
      {row(9, (i) => {
        const angle = (i - 4) * 0.367
        return (
          <group
            position={[
              Math.sin(angle) * 0.345,
              -0.083,
              -Math.cos(angle) * 0.302,
            ]}
            rotation-z={Math.sin(angle) * 0.17}
          >
            {ball(0, 0, 0, 0.122, 0.371, 0.157, i % 2 ? '#392324' : hair)}
            <group position-y={-0.254} rotation-z={Math.sin(i * 2) * 0.4}>
              {ball(0, 0, 0, 0.112, 0.211, 0.129, i % 2 ? '#392324' : hair)}
            </group>
          </group>
        )
      })}
      <group position={[0.098, 0.296, 0.211]} rotation-z={-0.58}>
        {ball(0, 0, 0, 0.348, 0.157, 0.176, hair)}
        {ball(0.034, 0.065, 0.143, 0.248, 0.031, 0.035, '#52312c')}
      </group>
      <group position={[-0.272, 0.203, 0.155]} rotation-z={0.91}>
        {ball(0, 0, 0, 0.228, 0.11, 0.163, hair)}
      </group>
      {row(2, (i) => (
        <group position={[i ? 0.356 : -0.356, -0.132, 0.134]}>
          <mesh>
            <torusGeometry args={[0.067, 0.009, 6, 18]} />
            <meshStandardMaterial color="#ffd585" />
          </mesh>
        </group>
      ))}
    </SeatedTop>
  )
}
