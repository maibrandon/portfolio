import { useLayoutEffect, useMemo, useRef } from 'react'
import { groupBlocks, type Block } from './spatial'
import * as T from 'three'
export type { Block } from './spatial'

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
type Props = {
  items: Block[]
  lit?: boolean
  shape?: 'box' | 'leaves' | 'gable' | 'fir'
}

export function Blocks({ items, ...props }: Props) {
  // Small sets cost more draws than they save. Split only dense sets
  // into cells roughly the width of the opening view.
  const groups = useMemo(
    () => (items.length > 500 ? groupBlocks(items, 20) : null),
    [items],
  )
  if (!groups) return <Batch items={items} {...props} />
  return (
    <>
      {Array.from(groups, ([key, group]) => (
        <Batch key={key} items={group} {...props} />
      ))}
    </>
  )
}

function Batch({ items, lit = false, shape = 'box' }: Props) {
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
