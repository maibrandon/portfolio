import {
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
} from 'three'
import { cube, sphere, tube, white } from './batch.ts'

// Keep real joints for greetings, carrying and walking. Only consolidate
// the opaque primitives, leaving mouths, hitboxes and drop markers alone.
export function crowdBatch(root: Group, walkers: Group[]) {
  const local = new Matrix4()
  const matrix = new Matrix4()
  const batches = [cube, sphere, tube].map((geometry) => {
    const parts: {
      walker: Group
      mesh: Mesh
      color: MeshStandardMaterial['color']
    }[] = []
    for (const walker of walkers) {
      walker.traverse((mesh) => {
        if (
          !(mesh instanceof Mesh) ||
          mesh.geometry !== geometry ||
          !(mesh.material instanceof MeshStandardMaterial)
        )
          return
        parts.push({ walker, mesh, color: mesh.material.color })
        mesh.visible = false
      })
    }
    const batch = new InstancedMesh(geometry, white, parts.length)
    batch.castShadow = batch.receiveShadow = true
    // The active list is already culled in screen space and changes every frame.
    batch.frustumCulled = false
    batch.instanceMatrix.setUsage(DynamicDrawUsage)
    root.add(batch)
    return { batch, parts }
  })
  return {
    update() {
      root.updateWorldMatrix(true, false)
      local.copy(root.matrixWorld).invert()
      for (const walker of walkers)
        if (walker.visible) walker.updateMatrixWorld()
      for (const { batch, parts } of batches) {
        let count = 0
        for (const { walker, mesh, color } of parts) {
          if (!walker.visible) continue
          batch.setMatrixAt(
            count,
            matrix.multiplyMatrices(local, mesh.matrixWorld),
          )
          batch.setColorAt(count++, color)
        }
        batch.count = count
        batch.visible = count > 0
        if (count) {
          batch.instanceMatrix.needsUpdate = true
          batch.instanceColor!.needsUpdate = true
        }
      }
    },
    dispose() {
      for (const { batch, parts } of batches) {
        for (const { mesh } of parts) mesh.visible = true
        root.remove(batch)
        batch.dispose()
      }
    },
  }
}
