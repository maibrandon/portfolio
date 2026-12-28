import { PlacementMarker } from './PlacementMarker'
import { usePickup } from './usePickup'
import { friends } from './districtPlan'
import { useGreeting } from './useGreeting'

import { FriendModel, FriendLegs } from './FriendModel'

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

        <FriendLegs barney={barney} />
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
