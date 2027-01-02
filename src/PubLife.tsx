import { Wendy } from './Wendy'
import { Features } from './FriendModel'
import { ball, cyl, row } from './parts'
import { StaticParts } from './StaticParts'
import { DartGame } from './DartGame'
import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3, type Group, type Sprite } from 'three'
import { gsap } from 'gsap'
import { ServingGlass } from './ServingGlass'
import { WinterFigure } from './Neighbours'
import { walkers } from './districtPlan'
import {
  diningTables,
  booths,
  jukebox,
  bar,
  dartTable,
  darts,
  chairRadius,
} from './roomPlan'
import { notes } from './noteTextures'

function MusicNotes() {
  const root = useRef<Group>(null!)
  const animation = useRef<gsap.core.Tween | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const sprites = root.current.children as Sprite[]
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const clock = { t: 0 }
      animation.current = gsap.to(clock, {
        t: 1,
        repeat: -1,
        duration: 3.2,
        ease: 'none',
        onUpdate() {
          sprites.forEach((sprite, i) => {
            const t = (clock.t + i / 2) % 1
            sprite.position.set(
              (i ? 1 : -1) * (0.22 + 0.53 * Math.sin(t * 4)),
              3.23 + 2.65 * t,
              0.54,
            )
            sprite.material.opacity = Math.min(1, t * 6, (1 - t) * 4)
            sprite.material.rotation = Math.sin(t * 6) * 0.27
          })
          invalidate()
        },
      })
      return () => {
        animation.current = null
        sprites.forEach((s, i) => {
          s.position.set(i ? 0.55 : -0.35, 4 + i * 0.9, 0.54)
          s.material.opacity = 1
          s.material.rotation = 0
        })
        invalidate()
      }
    })
    return () => media.revert()
  }, [invalidate])
  useFrame(({ camera }) => {
    if (!animation.current) return
    projected.set(jukebox.x, 4.5, jukebox.z).project(camera)
    animation.current.paused(
      Math.abs(projected.x) > 1.2 || Math.abs(projected.y) > 1.25,
    )
  })
  return (
    <group ref={root} position={[jukebox.x, 0, jukebox.z]}>
      {notes.map((map, i) => (
        <sprite
          key={i}
          scale={i ? 1 : 0.8}
          position={[i ? 0.55 : -0.35, 4 + i * 0.9, 0.54]}
        >
          <spriteMaterial
            map={map}
            transparent
            depthWrite={false}
            color={i ? '#ffcd64' : '#ffefc4'}
          />
        </sprite>
      ))}
    </group>
  )
}
const projected = new Vector3()
function Regular({
  index,
  outfit = index,
}: {
  index: number
  outfit?: number
}) {
  return (
    <group name={'regular-' + index} scale={1.34}>
      <WinterFigure
        seated
        person={{ ...walkers[outfit], pose: 'cup' }}
        cup={
          index !== 2 &&
          index !== 3 && (
            <group name="pint" scale={0.72}>
              <group position-y={-0.26}>
                <ServingGlass />
              </group>
            </group>
          )
        }
      />
    </group>
  )
}
// Batch the seated bodies together. Only the heads move in conversation.
const outfits = [
  ['#88483d', '#edbc91', '#5d3221'],
  ['#236059', '#ad704c', '#271c21'],
  ['#535378', '#e9ac81', '#291a19'],
  ['#b57734', '#cb8459', '#633623'],
  ['#37568a', '#995434', '#211719'],
  ['#9c3848', '#f4c396', '#ac632d'],
  ['#40756d', '#da916a', '#4a2419'],
  ['#ad703b', '#f3be91', '#342531'],
  ['#804769', '#ae6945', '#271c21'],
  ['#44638a', '#ecae81', '#804121'],
]
function Lounge() {
  const seats = Array.from({ length: diningTables.length * 2 }, (_, i) => {
    const [x, z] = diningTables[Math.floor(i / 2)]
    const side = i % 2 ? -1 : 1
    return {
      x: x + (side * chairRadius * Math.sqrt(3)) / 2,
      z: z - chairRadius / 2,
      yaw: -side * 1.28,
    }
  })
  return (
    <>
      <StaticParts>
        {seats.map(({ x, z, yaw }, i) => {
          const [shirt, skin] = outfits[i % outfits.length]
          return (
            <group key={i} position={[x, 1.15, z]} rotation-y={yaw}>
              {ball(0, 0.5, 0, 0.455, 0.76, 0.37, shirt)}
              {row(2, (j) => (
                <group position-x={j ? 0.21 : -0.21}>
                  {ball(0, 0.12, 0.35, 0.18, 0.17, 0.52, '#242336')}
                  {cyl(0, -0.4, 0.71, 0.16, 1, '#242336')}
                  {ball(0, -0.94, 0.79, 0.19, 0.13, 0.27, '#231814')}
                  <group
                    rotation-x={-0.65}
                    position={[j ? 0.18 : -0.18, 0.64, 0.24]}
                  >
                    {ball(0, 0, 0, 0.16, 0.43, 0.16, shirt)}
                    {ball(0, -0.36, 0, 0.14, 0.15, 0.14, skin)}
                  </group>
                </group>
              ))}
              {cyl(0, 0.66, 0.94, 0.15, 0.42, '#bf702d')}
              {cyl(0, 0.88, 0.94, 0.15, 0.04, '#ffe6ba')}
            </group>
          )
        })}
      </StaticParts>
      {seats.map(({ x, z, yaw }, i) => {
        const [, skin, hair] = outfits[i % outfits.length]
        return (
          <group key={i} position={[x, 2.56, z]} rotation-y={yaw}>
            <group name={'diner-' + i} scale={1.33}>
              <StaticParts>
                <Features skin={skin} hair={hair} />
                {ball(0, 0.21, -0.07, 0.418, 0.29, 0.39, hair)}
                {ball(-0.09, 0.24, 0.18, 0.29, 0.11, 0.19, hair)}
                {ball(
                  0,
                  i % 2 ? 0.1 : -0.08,
                  -0.22,
                  0.38,
                  i % 2 ? 0.29 : 0.48,
                  0.24,
                  hair,
                )}
              </StaticParts>
            </group>
          </group>
        )
      })}
    </>
  )
}

export function PubLife() {
  return (
    <>
      <MusicNotes />
      <DartGame />
      <Wendy />
      <Lounge />
      <group
        position={[dartTable[0], 0, dartTable[1]]}
        rotation-y={darts.chairAngle}
      >
        <group position={[0, 0.45, chairRadius]} rotation-y={Math.PI}>
          <Regular index={5} outfit={0} />
        </group>
      </group>
      {[0, 3].map((id, i) => (
        <group key={id} position={[booths[id][0], 0, booths[id][1]]}>
          <group position={[-1.76, 0.72, i ? -1.31 : 0.37]} rotation-y={1.48}>
            <Regular index={i * 2} />
          </group>
          <group position={[1.76, 0.72, i ? -1.31 : 0.58]} rotation-y={-1.71}>
            <Regular index={i * 2 + 1} />
          </group>
        </group>
      ))}
      <group
        position={[booths[2][0], 0, booths[2][1]]}
        rotation-y={booths[2][2]}
      >
        <group position={[-1.76, 0.72, 0.15]} rotation-y={1.48}>
          <Regular index={6} outfit={4} />
        </group>
        <group position={[1.76, 0.72, 0.42]} rotation-y={-1.71}>
          <Regular index={7} outfit={5} />
        </group>
      </group>
      <group position={[bar.x - 1.66, 1.02, bar.z - 2]} rotation-y={1.88}>
        <Regular index={8} outfit={6} />
      </group>
      <group position={[bar.x - 1.66, 1.02, bar.z - 4]} rotation-y={1.28}>
        <Regular index={4} outfit={2} />
      </group>
    </>
  )
}
