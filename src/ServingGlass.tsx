import type { Object3D } from 'three'
import { box, cyl } from './parts'

// The bottom of the glass stays fixed while the ale and foam rise together.
export function ServingGlass({ empty = false }: { empty?: boolean }) {
  return (
    <>
      <mesh position-y={0.27}>
        <cylinderGeometry args={[0.16, 0.148, 0.49, 16, 1, true]} />
        <meshStandardMaterial
          color="#ffecd3"
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>
      {cyl(0, 0.022, 0, 0.154, 0.044, '#dbc597')}
      <mesh position-y={0.515} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.155, 0.013, 5, 16]} />
        <meshStandardMaterial color="#fff6da" />
      </mesh>
      <mesh position={[-0.155, 0.26, 0]}>
        <torusGeometry args={[0.115, 0.025, 6, 12]} />
        <meshStandardMaterial color="#f1d7ac" />
      </mesh>
      {box(-0.06, 0.27, 0.145, 0.018, 0.35, 0.013, '#fff1cc')}
      {!empty && (
        <group name="ale" position-y={0.042}>
          {cyl(0, 0.207, 0, 0.14, 0.414, '#d77b15')}
          {cyl(0, 0.446, 0, 0.15, 0.064, '#fff1c5')}
        </group>
      )}
    </>
  )
}

export function liquid(glass: Object3D) {
  const ale = glass.getObjectByName('ale')!
  return (amount: number) => {
    ale.visible = amount > 0.001
    ale.scale.y = Math.max(0.001, amount)
  }
}
