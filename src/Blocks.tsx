import {useLayoutEffect,useRef} from 'react'
import * as T from 'three'
// Batch repeated masonry, trim and street markings into one draw per group.
export type Block = [number, number, number, number, number, number, string]
export function Blocks({ items,lit=false,shape="box" }: { items: Block[];lit?:boolean;shape?:"box"|"leaves"|"gable" }) {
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
      {shape==='leaves'?<dodecahedronGeometry args={[.5,0]}/>:shape==='gable'?<coneGeometry args={[.5,1,4]}/>:<boxGeometry />}
      {lit?<meshBasicMaterial/>:<meshStandardMaterial/>}
    </instancedMesh>
  )
}

