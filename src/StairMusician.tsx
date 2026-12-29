import { useLayoutEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { notes } from './noteTextures'
import { Vector3, type Group, type Sprite } from 'three'
import { TracyModel } from './Tracy'
import { Ukulele } from './Ukulele'
import { stairSeat } from './Upstairs'

function musician(root: Group) {
  const part = (name: string) => root.getObjectByName(name)!
  const uke = part('ukulele'),
    head = part('tracy-head'),
    fret = part('tracy-fret'),
    strum = part('tracy-strum')
  const mouth = part('singing-mouth')
  const sprites = part('ukulele-notes').children as Sprite[]
  const down = new Vector3(0, -1, 0),
    target = new Vector3(),
    wrist = new Vector3(),
    joint = new Vector3(),
    axis = new Vector3()
  const elbows = [strum, fret].map((a) => a.getObjectByName('elbow')!)
  // Solve shoulder and elbow together. Neck and string contacts are
  // instrument-local so the fingers follow the tilt as she plays.
  function hold(which: typeof fret, x: number, y: number, z: number) {
    const side = which === fret ? 1 : -1
    const elbow = elbows[side > 0 ? 1 : 0]
    wrist
      .set(x, y, z)
      .multiplyScalar(uke.scale.x)
      .applyQuaternion(uke.quaternion)
      .add(uke.position)
      .sub(which.position)
    axis.copy(wrist).normalize()
    const length = Math.min(0.491, wrist.length())
    const along = (length * length + 0.25 ** 2 - 0.241 ** 2) / (2 * length)
    joint.set(side * 0.56, -1, 0)
    joint
      .addScaledVector(axis, -joint.dot(axis))
      .normalize()
      .multiplyScalar(Math.sqrt(Math.max(0, 0.25 ** 2 - along ** 2)))
      .addScaledVector(axis, along)
    target.copy(joint)
    which.quaternion.setFromUnitVectors(down, target.normalize())
    target.copy(wrist).sub(joint).normalize()
    target.applyQuaternion(inverse.copy(which.quaternion).invert())
    elbow.quaternion.setFromUnitVectors(down, target.normalize())
  }
  const inverse = fret.quaternion.clone()

  uke.scale.setScalar(0.72)
  return (t: number) => {
    const sway = 0.009 * Math.sin(t * 1.28)
    uke.position.set(-0.105, 0.845 + sway, 0.308)
    uke.rotation.set(-0.045, 0, 0.62 + sway, 'YXZ')
    const phrase = Math.sin(t * 1.65)
    head.rotation.z = 0.105 * phrase
    head.rotation.x = 0.115 + 0.052 * Math.cos(t * 1.65)
    mouth.scale.y =
      0.29 +
      (0.46 + 0.24 * Math.sin(5.1 * t) + 0.17 * Math.sin(7.2 * t)) *
        Math.min(1, Math.abs(Math.sin(t * 0.67)) * 3)
    sprites.forEach((sprite, i) => {
      const life = ((t * 1.65) / (2 * Math.PI) + i * 0.5) % 1
      sprite.position.set(
        (i ? 1 : -1) * (0.15 + 0.68 * Math.sin(life * 2.24)),
        0.91 + 1.46 * life,
        0.48,
      )
      sprite.material.opacity = Math.min(0.93, life * 5, (1 - life) * 4)
      sprite.material.rotation = 0.22 * Math.sin(life * 6 + i)
    })
    head.rotation.y = 0.13 + 0.045 * Math.sin(t * 0.83)
    const stroke = Math.sin(t * 1.65)
    hold(fret, 0.61 + 0.025 * Math.sin(0.64 * t), -0.045, 0.066)
    hold(
      strum,
      0.015 + 0.04 * stroke,
      0.079 * stroke,
      0.165 + 0.012 * stroke * stroke,
    )
  }
}
export function StairMusician() {
  const root = useRef<Group>(null!)
  const play = useRef<ReturnType<typeof musician> | null>(null)
  useLayoutEffect(() => {
    const pose = musician(root.current)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      play.current = media.matches ? null : pose
      pose(0)
    }
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useFrame(({ clock }) => play.current?.(clock.elapsedTime))
  return (
    <group ref={root} position={stairSeat} scale={0.94}>
      <TracyModel seated />
      <Ukulele />
      <group name="ukulele-notes">
        {notes.map((map, i) => (
          <sprite key={i} scale={i ? 0.225 : 0.19}>
            <spriteMaterial
              map={map}
              transparent
              depthWrite={false}
              color={i ? '#ffce62' : '#ffeec1'}
              toneMapped={false}
            />
          </sprite>
        ))}
      </group>
    </group>
  )
}
