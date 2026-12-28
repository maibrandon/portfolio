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
    <StaticParts>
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
          position={[i ? 0.305 : -0.305, 1.126, 0]}
          rotation={[arm, 0, i ? 0.11 : -0.11]}
        >
          {ball(0, -0.207, 0, 0.115, 0.316, 0.123, sleeve)}
          {cyl(0, -0.44, 0, 0.098, 0.074, sleeve)}
          {ball(0, -0.52, 0, 0.094, 0.104, 0.1, skin)}
          {ball(i ? -0.054 : 0.054, -0.51, 0.078, 0.049, 0.057, 0.045, skin)}
        </group>
      ))}
      <group position-y={1.573} rotation-y={turn}>
        <Features skin={skin} hair={hair} />
        {children}
      </group>
    </StaticParts>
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
