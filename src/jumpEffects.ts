import {
  IcosahedronGeometry,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  Vector3,
} from 'three'
import { gsap } from 'gsap'

const puff = new IcosahedronGeometry(1, 0)
const up = new Vector3(0, 1, 0)
const duration = 0.32

// Keep the original outward drift. Only allocate a batch at touchdown.
export function landingDust(
  world: Object3D,
  feet: Vector3,
  invalidate: () => void,
) {
  const dust = new InstancedMesh(
    puff,
    new MeshBasicMaterial({
      color: '#ffdfb1',
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    7,
  )
  dust.frustumCulled = false
  dust.position.copy(feet)
  world.add(dust)
  const part = new Object3D(),
    direction = new Vector3()
  const fade = { t: 0 }
  function draw() {
    const t = fade.t
    const remaining = 1 - t * t
    dust.material.opacity = 0.42 * remaining
    const size = 0.26 * remaining
    for (let i = 0; i < dust.count; i++) {
      const angle = (2 * Math.PI * i) / dust.count
      const radius = (0.33 + t * 0.87) * (i % 2 ? 1 : 1.25)
      direction.set(Math.cos(angle), 0.25, Math.sin(angle)).normalize()
      part.position.copy(direction).multiplyScalar(radius)
      part.quaternion.setFromUnitVectors(up, direction)
      part.scale.set(size, size * 1.35, size)
      part.updateMatrix()
      dust.setMatrixAt(i, part.matrix)
    }
    dust.instanceMatrix.needsUpdate = true
    invalidate()
  }
  function dispose() {
    dust.removeFromParent()
    dust.dispose()
    dust.material.dispose()
    invalidate()
  }
  draw()
  return gsap.to(fade, {
    t: 1,
    duration,
    ease: 'none',
    onUpdate: draw,
    onComplete: dispose,
    onInterrupt: dispose,
  })
}
