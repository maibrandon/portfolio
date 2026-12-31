import {
  BoxGeometry,
  SphereGeometry,
  CylinderGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type BufferGeometry,
} from 'three'

export const cube = new BoxGeometry(),
  sphere = new SphereGeometry(1, 18, 14),
  tube = new CylinderGeometry(1, 1, 1, 24)
const partGeometry = new Set<BufferGeometry>([cube, sphere, tube])

export const white = new MeshStandardMaterial()

export function batchParts(group: Group) {
  group.updateWorldMatrix(true, true)
  const inverse = group.matrixWorld.clone().invert()
  const batches = new Map<
    BufferGeometry,
    Mesh<BufferGeometry, MeshStandardMaterial>[]
  >()
  group.traverseVisible((node) => {
    if (
      !(node instanceof Mesh) ||
      node instanceof InstancedMesh ||
      !partGeometry.has(node.geometry) ||
      !node.castShadow ||
      !node.receiveShadow ||
      !(node.material instanceof MeshStandardMaterial) ||
      node.material.map ||
      node.material.transparent
    )
      return
    const batch = batches.get(node.geometry)
    if (batch) batch.push(node)
    else batches.set(node.geometry, [node])
  })
  const instances: InstancedMesh[] = []
  const matrix = new Matrix4()
  for (const [geometry, meshes] of batches) {
    if (meshes.length < 3) continue
    const batch = new InstancedMesh(geometry, white, meshes.length)
    batch.castShadow = batch.receiveShadow = true
    meshes.forEach((mesh, i) => {
      batch.setMatrixAt(i, matrix.multiplyMatrices(inverse, mesh.matrixWorld))
      batch.setColorAt(i, mesh.material.color)
      mesh.visible = false
    })
    group.add(batch)
    instances.push(batch)
  }
  return () => {
    for (const meshes of batches.values())
      for (const mesh of meshes) mesh.visible = true
    for (const batch of instances) {
      batch.removeFromParent()
      batch.dispose()
    }
  }
}
