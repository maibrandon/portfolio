import { DartGame } from './DartGame'
import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3, type Group, type Sprite } from 'three'
import { gsap } from 'gsap'
import { ServingGlass } from './ServingGlass'
import { WinterFigure } from './Neighbours'
import { walkers } from './districtPlan'
import { booths, jukebox, bar, dartTable, darts, chairRadius } from './roomPlan'
import { paint } from './parts'

const notes = [false, true].map((pair) =>
  paint(96, 96, (c) => {
    c.fillStyle = '#fff'
    for (const x of pair ? [33, 79] : [47]) {
      const y = x === 79 ? 65 : 75
      c.beginPath()
      c.ellipse(x - 11, y, 17, 12, -0.4, 0, Math.PI * 2)
      c.fill()
      c.fillRect(x - 5, y - 57, 8, 57)
    }
    c.beginPath()
    if (pair) {
      c.moveTo(28, 18)
      c.lineTo(82, 8)
      c.lineTo(82, 22)
      c.lineTo(28, 32)
    } else {
      c.moveTo(50, 18)
      c.bezierCurveTo(56, 33, 88, 28, 70, 61)
      c.quadraticCurveTo(71, 42, 47, 40)
    }
    c.fill()
  }),
)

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
          <group name="pint" scale={0.72}>
            <group position-y={-0.26}>
              <ServingGlass />
            </group>
          </group>
        }
      />
    </group>
  )
}
export function PubLife() {
  return (
    <>
      <MusicNotes />
      <DartGame />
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
          <group position={[-1.76, 0.72, 0.37]} rotation-y={1.48}>
            <Regular index={i * 2} />
          </group>
          <group position={[1.76, 0.72, 0.58]} rotation-y={-1.71}>
            <Regular index={i * 2 + 1} />
          </group>
        </group>
      ))}
      <group position={[bar.x - 1.66, 1.02, bar.z - 4]} rotation-y={1.28}>
        <Regular index={4} outfit={2} />
      </group>
    </>
  )
}
