import { PlacementMarker } from './PlacementMarker'
import { usePickup } from './usePickup'
import type { RefObject } from 'react'
import { DoorwayFriends } from './DoorwayFriends'
import { useGreeting } from './useGreeting'
import { StaticParts } from './StaticParts'
import { useEffect, useRef, type ReactNode } from 'react'
import { useThree } from '@react-three/fiber'
import { gsap } from 'gsap'
import type { Group } from 'three'
import { ball, box, cyl, row } from './parts'
import { neighbours, pubGuests } from './districtPlan'

import { doorAngle, visitDuration, visitPose } from './visit'

type Outfit = {
  size: number
  coat: string
  scarf: string
  skin: string
  pose: 'wave' | 'gift' | 'cup' | 'walk' | 'leash'
  x: number
  z: number
  turn: number
}

export function WinterCoat({
  person,
  children,
  walker,
  inPark = false,
  pause,
}: {
  children?: ReactNode
  person: Outfit
  walker?: RefObject<Group>
  inPark?: boolean
  pause?: (value: boolean) => void
}) {
  const { x, z, turn, size, pose } = person
  const walking = pose === 'walk' || pose === 'leash'
  const { root, body, marker, down } = usePickup(
    inPark ? 'park' : walking ? 'promenade' : 'shops',
    walker,
    pause,
  )
  const leftHand = pose === 'leash'
  const { torso, head, mitten, greet } = useGreeting(leftHand)
  const hand = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    if (!hand.current) return
    const context = gsap.matchMedia()
    context.add('(prefers-reduced-motion: no-preference)', () => {
      gsap
        .timeline({ repeat: -1, repeatDelay: 6, delay: 1.5 })
        .to(hand.current!.rotation, {
          z: 2.84,
          duration: 0.23,
          yoyo: true,
          repeat: 5,
          ease: 'sine.inOut',
          onUpdate: invalidate,
        })
    })
    return () => context.revert()
  }, [invalidate])
  return (
    <group
      ref={root}
      userData={{ resident: true }}
      position={[x, 0.06, z]}
      rotation-y={turn}
      scale={size}
    >
      <PlacementMarker marker={marker} />
      <group ref={body}>
        <mesh position-y={1.08} onPointerDown={down} onClick={greet}>
          <boxGeometry args={[1.02, 2.16, 0.82]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        <WinterFigure
          person={person}
          torso={torso}
          head={head}
          mitten={mitten}
          hand={hand}
        />
        {children}
      </group>
    </group>
  )
}
// The same clothing and joints indoors, without street hitboxes or drag handlers.
export function WinterFigure({
  person,
  seated = false,
  simple = false,
  cup,
  throwingArm,
  torso,
  head,
  mitten,
  hand,
}: {
  person: Pick<Outfit, 'coat' | 'scarf' | 'skin' | 'pose'>
  seated?: boolean
  // Decorative background pedestrians: fewer meshes, no facial detail.
  simple?: boolean
  cup?: ReactNode
  throwingArm?: ReactNode
  torso?: RefObject<Group | null>
  head?: RefObject<Group | null>
  mitten?: RefObject<Group | null>
  hand?: RefObject<Group | null>
}) {
  const { coat, scarf, skin, pose } = person
  const walking = pose === 'walk' || pose === 'leash'
  const leftHand = pose === 'leash'
  if (simple) {
    // Background crowd figure: one static batch for body/head/hat (three
    // materials), two leg pivots, two arm pivots. Seven draws total.
    return (
      <>
        {row(2, (i) => (
          <group
            name={i ? 'rightLeg' : 'leftLeg'}
            position={[i ? 0.145 : -0.145, 0.53, 0]}
          >
            {cyl(0, -0.26, 0, 0.095, 0.55, '#293041')}
          </group>
        ))}
        <StaticParts>
          {ball(0, 0.8, 0, 0.334, 0.485, 0.275, coat)}
          {cyl(0, 0.597, 0, 0.316, 0.23, coat)}
          {cyl(0, 1.164, 0, 0.347, 0.158, scarf)}
          {ball(0, 1.47, 0, 0.383, 0.369, 0.365, skin)}
          {ball(0, 1.72, -0.012, 0.4, 0.31, 0.398, coat)}
          {cyl(0, 1.705, 0, 0.415, 0.122, scarf)}
        </StaticParts>
        {row(2, (i) => (
          <group
            position={[i ? 0.276 : -0.276, 1.026, 0]}
            name={i ? 'rightArm' : 'leftArm'}
            rotation={[0, 0, i ? 0.22 : -0.22]}
          >
            {ball(0, -0.27, 0, 0.119, 0.34, 0.118, coat)}
          </group>
        ))}
      </>
    )
  }
  return (
    <>
      {' '}
      {row(2, (i) => (
        <group
          rotation-x={seated ? -1.46 : 0}
          name={i ? 'rightLeg' : 'leftLeg'}
          position={[i ? 0.145 : -0.145, 0.53, 0]}
        >
          {cyl(0, simple ? -0.26 : -0.22, 0, 0.095, simple ? 0.55 : 0.47, '#293041')}
          {!simple && (
            <group position-y={-0.442} rotation-x={seated ? 1.46 : 0}>
              {seated && cyl(0, -0.16, 0, 0.094, 0.38, '#293041')}
              {ball(0, seated ? -0.34 : 0, 0.043, 0.124, 0.092, 0.183, '#312322')}
            </group>
          )}
        </group>
      ))}
      <group ref={torso}>
        <StaticParts>
          {ball(0, 0.8, 0, 0.334, 0.485, 0.275, coat)}
          {cyl(0, 0.597, 0, 0.316, 0.23, coat)}
          {cyl(0, 1.164, 0, 0.347, 0.158, scarf)}
          {!simple && box(-0.124, 0.979, 0.263, 0.141, 0.39, 0.09, scarf)}
        </StaticParts>
        <group name="winter-head" ref={head} position-y={1.47}>
          <group position-y={-1.47}>
            <StaticParts>
              {ball(0, 1.47, 0, 0.383, 0.369, 0.365, skin)}
              {!simple &&
                row(2, (i) =>
                  ball(
                  i ? 0.135 : -0.135,
                  1.48,
                  0.337,
                  0.032,
                  0.046,
                  0.029,
                    '#261820',
                  ),
                )}
              {!simple && (
                <mesh position={[0, 1.399, 0.357]} rotation-z={Math.PI + 0.26}>
                  <torusGeometry args={[0.058, 0.012, 5, 10, Math.PI - 0.52]} />
                  <meshBasicMaterial color="#6e342a" />
                </mesh>
              )}
              {ball(0, 1.72, -0.012, 0.4, 0.31, 0.398, coat)}
              {cyl(0, 1.705, 0, 0.415, 0.122, scarf)}
              {!simple && ball(0, 2.04, 0, 0.119, 0.121, 0.119, scarf)}
            </StaticParts>
          </group>
        </group>
        {/* Figures face +Z, so their anatomical right shoulder is on -X. */}
        {row(2, (i) =>
          !i && throwingArm ? (
            throwingArm
          ) : (
            <group
              position={[i ? 0.276 : -0.276, 1.026, 0]}
              name={i ? 'rightArm' : 'leftArm'}
              rotation={
                walking
                  ? [0, 0, i ? 0.22 : -0.22]
                  : [-1.23, i ? -0.43 : 0.43, 0, 'YXZ']
              }
            >
              {!(i && pose === 'wave') && (
                <group ref={i === (leftHand ? 0 : 1) ? mitten : undefined}>
                  {ball(0, simple ? -0.27 : -0.201, 0, 0.119, simple ? 0.34 : 0.271, 0.118, coat)}
                  {!simple && ball(0, -0.408, 0, 0.111, 0.126, 0.12, scarf)}
                </group>
              )}
            </group>
          ),
        )}
        {pose === 'wave' && (
          <group ref={hand} position={[0.277, 1.02, 0]} rotation-z={2.04}>
            <group ref={mitten}>
              {ball(0, -0.215, 0, 0.114, 0.299, 0.108, coat)}
              {ball(0, -0.509, 0, 0.113, 0.137, 0.111, scarf)}
            </group>
          </group>
        )}
        {walking ? null : pose === 'gift' ? (
          <>
            {box(0, 0.932, 0.401, 0.474, 0.404, 0.365, '#a42132')}
            {box(0, 0.932, 0.401, 0.082, 0.418, 0.385, '#f5be57')}
            {box(0, 0.96, 0.401, 0.485, 0.078, 0.38, '#f5be57')}
            {row(2, (i) =>
              ball(
                i ? 0.077 : -0.077,
                1.18,
                0.402,
                0.1,
                0.056,
                0.067,
                '#f5be57',
              ),
            )}
          </>
        ) : (
          (cup ?? (
            <>
              {cyl(0, 0.93, 0.366, 0.124, 0.307, '#af3932')}
              {cyl(0, 1.095, 0.366, 0.143, 0.057, '#fff1d2')}
              {cyl(0, 0.925, 0.366, 0.126, 0.091, '#eac294')}
            </>
          ))
        )}
      </group>
    </>
  )
}
export function Neighbours() {
  return (
    <>
      <DoorwayFriends />
      {neighbours.map((person) => (
        <WinterCoat key={person.x} person={person} />
      ))}
    </>
  )
}

// One timeline moves both guests and the hinged door. During the quiet
// interval it schedules no frames, and reduced motion leaves the door shut.
export function PubVisit({ children }: { children: ReactNode }) {
  const trip = useRef<gsap.core.Tween | null>(null)
  const busy = useRef(0)
  function pause(value: boolean) {
    busy.current += value ? 1 : -1
    trip.current?.paused(busy.current > 0)
  }
  const hinge = useRef<Group>(null)
  const guests = useRef<Group>(null)
  const invalidate = useThree((state) => state.invalidate)
  useEffect(() => {
    const door = hinge.current!
    const models = guests.current!.children.map((model) => ({
      model,
      left: model.getObjectByName('leftLeg')!,
      right: model.getObjectByName('rightLeg')!,
    }))
    function render(seconds: number) {
      door.rotation.y = doorAngle(seconds)
      models.forEach(({ model, left, right }, i) => {
        const pose = visitPose(seconds, pubGuests[i])
        model.visible = pose.visible
        model.position.set(
          pose.x,
          pose.y - 0.06 + 0.04 * Math.abs(pose.swing),
          pose.z,
        )
        model.rotation.y = pose.yaw
        right.rotation.x = pose.swing * 0.46
        left.rotation.x = -right.rotation.x
      })
      invalidate()
    }
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const time = { seconds: 0 }
      trip.current = gsap.to(time, {
        seconds: visitDuration,
        ease: 'none',
        duration: visitDuration,
        delay: 1.2,
        repeat: -1,
        repeatDelay: 12,
        onUpdate: () => render(time.seconds),
      })
      return () => render(0)
    })
    return () => media.revert()
  }, [invalidate])
  return (
    <>
      <group ref={hinge} position-x={0.69}>
        <group position-x={-0.69}>{children}</group>
      </group>
      <group ref={guests}>
        {pubGuests.map((guest) => (
          <group key={guest.coat} visible={false}>
            <WinterCoat
              pause={pause}
              person={{ ...guest, x: 0, z: 0, turn: 0, pose: 'cup' }}
            />
          </group>
        ))}
      </group>
    </>
  )
}
