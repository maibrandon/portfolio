import { useLayoutEffect, useRef } from 'react'
import * as T from 'three'
const triangle = new T.Shape()
triangle.moveTo(-0.5, -0.5)
triangle.lineTo(0.5, -0.5)
triangle.lineTo(0, 0.5)
triangle.closePath()
const gable = new T.ExtrudeGeometry(triangle, {
  depth: 1,
  bevelEnabled: false,
}).translate(0, 0, -0.5)

// Batch repeated masonry, trim and street markings into one draw per group.
export type Block = [number, number, number, number, number, number, string]
export function Blocks({
  items,
  lit = false,
  shape = 'box',
}: {
  items: Block[]
  lit?: boolean
  shape?: 'box' | 'leaves' | 'gable' | 'fir'
}) {
  const ref = useRef<T.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const mesh = ref.current
    items.forEach(([x, y, z, w, h, d, color], i) => {
      mesh.setMatrixAt(
        i,
        new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
      )
      mesh.setColorAt(i, new T.Color(color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [items])
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, items.length]}
      receiveShadow
    >
      {shape === 'fir' ? (
        <coneGeometry args={[0.5, 1, 9]} />
      ) : shape === 'leaves' ? (
        <dodecahedronGeometry args={[0.5, 0]} />
      ) : shape === 'gable' ? (
        <primitive object={gable} attach="geometry" />
      ) : (
        <boxGeometry />
      )}
      {lit ? <meshBasicMaterial /> : <meshStandardMaterial />}
    </instancedMesh>
  )
}
