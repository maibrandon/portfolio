import { PlacementMarker } from './PlacementMarker'
import { usePickup } from './usePickup'
import { friends } from './districtPlan'
import { ball, cyl, row } from './parts'
import { useGreeting } from './useGreeting'

import { FriendModel } from './FriendModel'

function Friend({ name }: { name: keyof typeof friends }) {
  const { root, body, marker, down } = usePickup('shops')
  const barney = name === 'Barney'
  const { x, z, turn, size } = friends[name]
  const { torso, head, mitten, greet } = useGreeting(false)
  return (
    <group
      ref={root}
      userData={{ resident: true }}
      name={name}
      position={[x, 0.06, z]}
      rotation-y={turn}
      scale={size}
    >
      <PlacementMarker marker={marker} />
      <group ref={body}>
        <mesh position-y={1.12} onPointerDown={down} onClick={greet}>
          <boxGeometry args={[1.04, 2.24, 0.85]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        {row(2, (i) => (
          <group
            name={i ? 'rightLeg' : 'leftLeg'}
            position={[i ? 0.143 : -0.143, 0.53, 0]}
          >
            {ball(0, -0.482, 0.058, 0.138, 0.048, 0.209, '#211b1b')}
            {cyl(0, -0.189, 0, 0.124, 0.53, barney ? '#35353e' : '#354963')}
            {ball(
              0,
              -0.439,
              0.053,
              0.133,
              0.1,
              0.202,
              barney ? '#28201c' : '#49332a',
            )}
          </group>
        ))}
        <FriendModel
          barney={barney}
          torso={torso}
          head={head}
          mitten={mitten}
        />
      </group>
    </group>
  )
}
export function DoorwayFriends() {
  return (
    <>
      <Friend name="Barney" />
      <Friend name="Ted" />
    </>
  )
}
