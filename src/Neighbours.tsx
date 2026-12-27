import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { gsap } from 'gsap'
import type { Group } from 'three'
import { ball, box, cyl, row } from './parts'
import { neighbours } from './districtPlan'

function WinterCoat({ person }: { person: (typeof neighbours)[number] }) {
  const { x, z, turn, size, coat, scarf, skin, pose } = person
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
    <group position={[x, 0.06, z]} rotation-y={turn} scale={size}>
      {ball(0, 0.018, 0, 0.45, 0.015, 0.3, '#44342a')}
      {row(2, (i) => (
        <group position-x={i ? 0.145 : -0.145}>
          {cyl(0, 0.31, 0, 0.095, 0.47, '#293041')}
          {ball(0, 0.088, 0.043, 0.124, 0.092, 0.183, '#312322')}
        </group>
      ))}
      {ball(0, 0.8, 0, 0.334, 0.485, 0.275, coat)}
      {cyl(0, 0.597, 0, 0.316, 0.23, coat)}
      {ball(0, 1.47, 0, 0.383, 0.369, 0.365, skin)}
      {row(2, (i) =>
        ball(i ? 0.135 : -0.135, 1.48, 0.337, 0.032, 0.046, 0.029, '#261820'),
      )}
      <mesh position={[0, 1.399, 0.357]} rotation-z={Math.PI + 0.26}>
        <torusGeometry args={[0.058, 0.012, 5, 10, Math.PI - 0.52]} />
        <meshBasicMaterial color="#6e342a" />
      </mesh>
      {ball(0, 1.72, -0.012, 0.4, 0.31, 0.398, coat)}
      {cyl(0, 1.705, 0, 0.415, 0.122, scarf)}
      {ball(0, 2.04, 0, 0.119, 0.121, 0.119, scarf)}
      {cyl(0, 1.164, 0, 0.347, 0.158, scarf)}
      {box(-0.124, 0.979, 0.263, 0.141, 0.39, 0.09, scarf)}
      {row(2, (i) => (
        <group
          position={[i ? 0.276 : -0.276, 1.026, 0]}
          rotation={[-1.23, i ? -0.43 : 0.43, 0, 'YXZ']}
        >
          {!(i && pose === 'wave') && (
            <>
              {ball(0, -0.201, 0, 0.119, 0.271, 0.118, coat)}
              {ball(0, -0.408, 0, 0.111, 0.126, 0.12, scarf)}
            </>
          )}
        </group>
      ))}
      {pose === 'wave' && (
        <group ref={hand} position={[0.277, 1.02, 0]} rotation-z={2.04}>
          {ball(0, -0.215, 0, 0.114, 0.299, 0.108, coat)}
          {ball(0, -0.509, 0, 0.113, 0.137, 0.111, scarf)}
        </group>
      )}
      {pose === 'gift' ? (
        <>
          {box(0, 0.932, 0.401, 0.474, 0.404, 0.365, '#a42132')}
          {box(0, 0.932, 0.401, 0.082, 0.418, 0.385, '#f5be57')}
          {box(0, 0.96, 0.401, 0.485, 0.078, 0.38, '#f5be57')}
          {row(2, (i) =>
            ball(i ? 0.077 : -0.077, 1.18, 0.402, 0.1, 0.056, 0.067, '#f5be57'),
          )}
        </>
      ) : (
        <>
          {cyl(0, 0.93, 0.366, 0.124, 0.307, '#af3932')}
          {cyl(0, 1.095, 0.366, 0.143, 0.057, '#fff1d2')}
          {cyl(0, 0.925, 0.366, 0.126, 0.091, '#eac294')}
        </>
      )}
    </group>
  )
}
export function Neighbours() {
  return (
    <>
      {neighbours.map((person) => (
        <WinterCoat key={person.x} person={person} />
      ))}
    </>
  )
}
