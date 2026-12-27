import { useEffect, useRef } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import type { Group } from 'three'
import { gsap } from 'gsap'
import { greetingPose } from './greeting'

const ease = gsap.parseEase('sine.inOut')
export function useGreeting(leash: boolean) {
  const torso = useRef<Group>(null)
  const head = useRef<Group>(null)
  const mitten = useRef<Group>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  const camera = useThree((s) => s.camera)

  function finish() {
    torso.current?.quaternion.identity()
    head.current?.quaternion.identity()
    mitten.current?.quaternion.identity()
    tween.current = null
    invalidate()
  }
  useEffect(
    () => () => {
      tween.current?.kill()
    },
    [],
  )

  function greet(e: ThreeEvent<MouseEvent>) {
    // R3F can raycast hidden visitors between trips.
    let returning = false
    for (
      let node: typeof e.object | null = e.object;
      node;
      node = node.parent
    ) {
      if (!node.visible) return
      if (node.userData.held) returning = true
    }
    // A passing guest should not block entry through the glowing door.
    if (
      !returning &&
      e.ray.direction.z < -0.15 &&
      e.intersections.some((hit) => hit.object.name === 'pub-entrance')
    )
      return
    e.stopPropagation()
    if (!head.current || !mitten.current || !torso.current) return
    tween.current?.kill()
    const pose = greetingPose(
      torso.current,
      head.current,
      mitten.current,
      leash,
    )
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pose(camera.quaternion, 1, 2.23)
      invalidate()
      tween.current = gsap.delayedCall(1.2, finish)
      return
    }
    const time = { t: 0 }
    tween.current = gsap.to(time, {
      t: 1.9,
      duration: 1.9,
      ease: 'none',
      onUpdate() {
        const t = time.t
        const amount = ease(Math.min(1, t / 0.32, (1.9 - t) / 0.36))
        pose(camera.quaternion, amount, 2.32 + 0.44 * Math.sin(t * 13))
        invalidate()
      },
      onComplete: finish,
    })
  }
  return { torso, head, mitten, greet }
}
