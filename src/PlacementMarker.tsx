import type { Group } from 'three'
import type { RefObject } from 'react'

export function PlacementMarker({ marker }: { marker: RefObject<Group> }) {
  return (
    <group ref={marker} visible={false}>
      <mesh rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.45, 28]} />
        <meshBasicMaterial
          color="#2c180d"
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
