import { useLayoutEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import type { Group } from 'three'
import { gsap } from 'gsap'
import type { Person } from './world'

// Both end seats open onto the front aisle. Slide to the end of the cushion
// before standing so neither the table nor the backrest cuts through the legs.
export function useBoothWalk(p: Person, paused: boolean) {
  const root = useRef<Group>(null!)
  const motion = useRef<gsap.core.Timeline | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    if (p.name !== 'Ted' && p.name !== 'Barney') return
    const model = root.current
    const part = (name: string) => model.getObjectByName(name)!
    const hips = part('hips'),
      shins = part('shins'),
      thighs = part('thighs')
    const left = part('leftLeg'),
      right = part('rightLeg')
    const sleeve = part('leftSleeve'),
      other = part('rightSleeve'),
      neck = part('neck')
    const side = Math.sign(p.x)
    const start = {
      x: p.x,
      z: p.z,
      angle: -p.x * 0.285,
      rise: 0,
      stride: 0,
      look: side * 0.24,
    }
    const pose = { ...start }
    function render() {
      const { x, z, angle, rise, stride, look } = pose
      const swing = Math.sin(stride * Math.PI)
      model.position.set(x, 1.09 - 0.39 * rise + 0.052 * Math.abs(swing), z)
      model.rotation.y = angle
      hips.rotation.y = (1 - rise) * ((-side * Math.PI) / 2 - start.angle)
      shins.position.z = 0.67 * (1 - rise)
      thighs.visible = rise < 0.999
      thighs.scale.z = Math.max(0.001, 1 - rise)
      neck.rotation.y = look
      left.rotation.x = swing * 0.55
      right.rotation.x = -left.rotation.x
      sleeve.rotation.x = -0.81 + 0.64 * rise - swing * 0.32
      other.rotation.x = -0.81 + 0.64 * rise + swing * 0.32
      invalidate()
    }
    const timeline = gsap.timeline({
      paused: true,
      repeat: -1,
      defaults: { ease: 'sine.inOut', onUpdate: render },
    })
    motion.current = timeline
    timeline
      // Keep the idle interval inside the timeline so pausing during a
      // hover never consumes the delay before the other guest walks.
      .to(
        pose,
        { z: 3.08, angle: -side * 0.89, look: 0, duration: 0.57 },
        side > 0 ? 6 : 21,
      )
      .to(pose, { x: side * 3.14, z: 3.98, angle: 0, rise: 1, duration: 0.62 })
      .to(pose, {
        x: side * 2.87,
        z: 4.95,
        angle: -side * 0.77,
        stride: 2,
        duration: 0.68,
      })
      .to(pose, {
        x: side * 0.86,
        z: 5.4,
        angle: -side * 1.46,
        stride: 6,
        duration: 1.32,
      })
      .to(pose, { look: side * 0.72, duration: 0.56 })
      .to(pose, { angle: side * 1.85, look: 0, duration: 0.88, delay: 0.85 })
      .to(pose, { x: side * 2.87, z: 4.95, stride: 10, duration: 1.32 })
      .to(pose, { angle: 0, look: -side * 0.49, duration: 0.58 })
      .to(pose, { x: side * 3.14, z: 3.98, stride: 12, duration: 0.68 })
      .to(pose, {
        x: p.x,
        z: 3.08,
        rise: 0,
        angle: -side * 0.89,
        look: 0,
        duration: 0.62,
      })
      .to(pose, { ...start, stride: 12, duration: 0.57 })
      .to({}, { duration: 0, onUpdate: undefined }, 32)
    return () => {
      timeline.kill()
      motion.current = null
    }
  }, [p, invalidate])
  useLayoutEffect(() => {
    const timeline = motion.current
    if (!timeline) return
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      if (!timeline) return
      if (preference.matches) timeline.pause(0, false)
      else timeline.paused(paused)
    }
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [p, paused])
  return root
}
