import { palette } from 'virtual:exterior'
import { decodeBlocks, type PackedBlocks } from './instanceData'
import { useLayoutEffect, useMemo, useRef } from 'react'
import { blockBatches, type Block } from './spatial'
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
  const batches = useMemo(() => blockBatches(items), [items])
  return batches.map((items, i) => <Batch key={i} data={items} {...props} />)
}

export function BakedBlocks({
  batches,
  ...props
}: { batches: PackedBlocks[] } & Omit<Props, 'items'>) {
  return batches.map((data, i) => <Batch key={i} data={data} {...props} />)
}

function Batch({
  data,
  lit = false,
  shape = 'box',
}: Omit<Props, 'items'> & { data: Block[] | PackedBlocks }) {
  const ref = useRef<T.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!Array.isArray(data)) {
      const { colors } = decodeBlocks(
        data,
        palette,
        mesh.instanceMatrix.array as Float32Array,
      )
      mesh.instanceColor = new T.InstancedBufferAttribute(colors, 3)
    } else
      data.forEach(([x, y, z, w, h, d, color], i) => {
        mesh.setMatrixAt(
          i,
          new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
        )
        mesh.setColorAt(i, new T.Color(color))
      })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [data])
  return (
    <instancedMesh
      ref={ref}
      args={[
        undefined,
        undefined,
        Array.isArray(data) ? data.length : data.count,
      ]}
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
