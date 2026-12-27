import {
  ConeGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  Vector3,
} from 'three'
import { gsap } from 'gsap'

const spike = new ConeGeometry(1, 1, 5)
const puff = new IcosahedronGeometry(1, 0)
const up = new Vector3(0, 1, 0)

function batch(dust: boolean, count: number) {
  const mesh = new InstancedMesh(
    dust ? puff : spike,
    new MeshBasicMaterial({
      color: dust ? '#ffdfb1' : '#fff2ad',
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    count,
  )
  mesh.frustumCulled = false
  mesh.visible = false
  return mesh
}

// Only allocated when a return actually leaves the ground. Two draw calls
// in flight, one on impact. Use the route clock so a tap pauses the trails.
export function jumpEffects(
  world: Object3D,
  camera: Object3D,
  invalidate: () => void,
) {
  const group = new Group()
  group.userData.noLanding = true
  const sparks = batch(false, 9),
    trails = batch(false, 3),
    dust = batch(true, 7)
  group.add(sparks, trails, dust)
  world.add(group)
  const part = new Object3D(),
    direction = new Vector3(),
    side = new Vector3(),
    last = new Vector3()
  let flying = false,
    start = 0,
    lastTime = 0
  let tail: gsap.core.Tween | undefined
  function burst(t: number) {
    const mesh = flying ? sparks : dust
    mesh.visible = t < 1
    if (!mesh.visible) return
    mesh.material.opacity = (flying ? 1 : 0.72) * (1 - t * t)
    for (let i = 0; i < mesh.count; i++) {
      const angle = (2 * Math.PI * i) / mesh.count
      const r = (0.33 + t * 0.87) * (i % 2 ? 1 : 1.25)
      const size = flying ? 0.105 * (1 - t * t) : 0.32 * (1 - t * t)
      direction
        .set(
          Math.cos(angle),
          flying ? 0.45 + (i % 3) * 0.38 : 0.25,
          Math.sin(angle),
        )
        .normalize()
      part.position.copy(direction).multiplyScalar(r)
      part.quaternion.setFromUnitVectors(up, direction)
      part.scale.set(size, flying ? r * 0.96 : size * 1.35, size)
      part.updateMatrix()
      mesh.setMatrixAt(i, part.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  function update(feet: Vector3, air: number, time: number) {
    if (flying ? air < 0.065 : air > 0.18) {
      flying = !flying
      start = time
      sparks.visible = dust.visible = trails.visible = false
      const mesh = flying ? sparks : dust
      mesh.position.copy(feet)
      if (flying) mesh.position.y -= Math.min(air, 0.24)
    }
    burst((time - start) / (flying ? 0.26 : 0.32))
    if (flying && time > start) {
      direction.subVectors(last, feet)
      const length = Math.min(
        3,
        (direction.length() * 0.2) / Math.max(0.001, time - lastTime),
      )
      direction.normalize()
      // Keep separate silhouettes even on a near-vertical fall.
      side
        .setFromMatrixColumn(camera.matrixWorld, 2)
        .cross(direction)
        .normalize()
      trails.visible = length > 0.12
      trails.material.opacity = 0.83 * Math.min(1, air * 2)
      part.quaternion.setFromUnitVectors(up, direction)
      for (let i = 0; i < 3; i++) {
        const span = length * (i === 1 ? 1 : 0.72)
        part.position.copy(feet).addScaledVector(direction, 0.66 + span / 2)
        part.position.y += 0.98
        part.position.addScaledVector(side, (i - 1) * 0.48)
        part.scale.set(0.084, span, 0.084)
        part.updateMatrix()
        trails.setMatrixAt(i, part.matrix)
      }
      trails.instanceMatrix.needsUpdate = true
    }
    last.copy(feet)
    lastTime = time
  }
  function dispose() {
    group.removeFromParent()
    for (const mesh of [sparks, trails, dust]) {
      mesh.dispose()
      mesh.material.dispose()
    }
    invalidate()
  }
  function finish() {
    if (!dust.visible) return dispose()
    const fade = { t: (lastTime - start) / 0.32 }
    tail = gsap.to(fade, {
      t: 1,
      duration: (1 - fade.t) * 0.32,
      ease: 'none',
      onUpdate: () => {
        burst(fade.t)
        invalidate()
      },
      onComplete: dispose,
    })
  }
  return {
    update,
    finish,
    cancel: () => {
      tail?.kill()
      dispose()
    },
  }
}
