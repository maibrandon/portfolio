import { cellsPerUnit as density } from './groundRoute.ts'
import {
  Box3,
  InstancedMesh,
  Matrix4,
  Mesh,
  Vector3,
  type Object3D,
  type Ray,
} from 'three'

// One compact top-down height map per mounted street. No scene-wide
// raycasts during a drag. Dynamic vehicles stay separate from static props.
const extent = 64,
  width = extent * 2 * density
const cell = (v: number) => Math.floor((v + extent) * density)
const cache = new WeakMap<Object3D, StreetSurfaces>()
export function streetSurfaces(scene: Object3D) {
  const fleet = scene.getObjectByName('traffic')!
  let map = cache.get(fleet)
  if (!map) {
    map = new StreetSurfaces(scene, fleet.children)
    cache.set(fleet, map)
  }
  return map
}

export class StreetSurfaces {
  private heights = new Float32Array(width * width)
  private vehicles: Object3D[]
  constructor(scene: Object3D, vehicles: Object3D[] = []) {
    this.vehicles = vehicles
    const matrix = new Matrix4(),
      box = new Box3(),
      size = new Vector3()
    function visit(this: StreetSurfaces, node: Object3D) {
      if (
        !node.visible ||
        node.name === 'traffic' ||
        node.userData.resident ||
        node.userData.noLanding
      )
        return
      if (
        node instanceof Mesh &&
        !node.material.transparent &&
        node.material.visible !== false
      ) {
        const geometry = node.geometry
        if (!geometry.boundingBox) geometry.computeBoundingBox()
        const batch = node instanceof InstancedMesh
        for (let i = 0; i < (batch ? node.count : 1); i++) {
          if (batch) {
            node.getMatrixAt(i, matrix)
            matrix.premultiply(node.matrixWorld)
          } else matrix.copy(node.matrixWorld)
          box.copy(geometry.boundingBox).applyMatrix4(matrix)
          box.getSize(size)
          // Exclude paving, light strands, overhead wires and small trim.
          if (box.max.y < 0.25 || size.x < 0.6 || size.z < 0.6) continue
          this.stamp(
            box,
            geometry.type === 'SphereGeometry' ||
              geometry.type === 'CylinderGeometry' ||
              geometry.type === 'ConeGeometry' ||
              geometry.type === 'DodecahedronGeometry',
          )
        }
      }
      for (const child of node.children) visit.call(this, child)
    }
    scene.updateMatrixWorld(true)
    visit.call(this, scene)
  }
  private stamp({ min, max }: Box3, round: boolean) {
    const margin = 0.28
    const cx = (min.x + max.x) / 2,
      cz = (min.z + max.z) / 2
    const rx = max.x - cx + margin,
      rz = max.z - cz + margin
    for (
      let j = Math.max(0, cell(min.z - margin));
      j <= Math.min(width - 1, cell(max.z + margin));
      j++
    ) {
      for (
        let i = Math.max(0, cell(min.x - margin));
        i <= Math.min(width - 1, cell(max.x + margin));
        i++
      ) {
        if (
          round &&
          (((i + 0.5) / density - extent - cx) / rx) ** 2 +
            (((j + 0.5) / density - extent - cz) / rz) ** 2 >
            1
        )
          continue
        const index = j * width + i
        this.heights[index] = Math.max(this.heights[index], max.y)
      }
    }
  }
  staticHeight(x: number, z: number) {
    return Math.abs(x) < extent && Math.abs(z) < extent
      ? this.heights[cell(z) * width + cell(x)]
      : 0
  }
  height(x: number, z: number, seconds = 0) {
    let y = this.staticHeight(x, z)
    for (const vehicle of this.vehicles) {
      const { tram, velocity = 0 } = vehicle.userData
      if (Math.abs(z - vehicle.position.z) > (tram ? 1.6 : 1.35)) continue
      const dx = Math.abs(x - vehicle.position.x - velocity * seconds)
      if (tram && dx < 8.2) y = Math.max(y, 3.48)
      if (!tram && dx < 2.65) y = Math.max(y, dx < 1.95 ? 1.75 : 1.1)
    }
    return y
  }
  // Walk down the orthographic pointer ray. If the first hit is a vertical
  // face, keep the feet in front of it instead of passing through the wall.
  pick(ray: Ray, target: Vector3) {
    const { origin, direction } = ray
    const step = Math.abs(direction.y) * 0.12
    if (step < 0.001) return false
    for (let y = Math.min(32, origin.y); y > 0; y -= step) {
      ray.at((y - origin.y) / direction.y, target)
      const h = this.height(target.x, target.z)
      if (h < y) continue
      if (h - y > step + 0.01) {
        target.addScaledVector(direction, -0.16)
        target.y = Math.max(y, this.height(target.x, target.z))
      } else target.y = h
      return true
    }
    return false
  }
}
