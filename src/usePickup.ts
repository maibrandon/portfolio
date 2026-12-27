import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type RefObject,
} from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { Vector3, type Group } from 'three'
import { gsap } from 'gsap'
import { carryPose } from './carry'
import { returnRoute, type Zone } from './returnRoute'

export type Pickup = {
  move: (x: number, y: number) => void
  end: (cancel: boolean) => void
}
export const PickupContext = createContext<RefObject<Pickup | null> | null>(
  null,
)

// Give the camera and residents a single owner for each drag. The canvas
// captures the pointer, so leaving the small hit box does not lose the person.
export function usePickup(
  zone: Zone,
  walker?: RefObject<Group>,
  pause?: (value: boolean) => void,
) {
  const slot = useContext(PickupContext)
  const body = useRef<Group>(null!)
  const own = useRef<Group>(null!)
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  const regrab = useRef<((x: number, y: number) => void) | null>(null)
  const cleanup = useRef<(() => void) | null>(null)
  useEffect(() => () => cleanup.current?.(), [])
  function down(e: ThreeEvent<PointerEvent>) {
    if (!slot || slot.current || !e.isPrimary || e.button !== 0) return
    const model = walker?.current ?? own.current
    for (let node: typeof e.object | null = e.object; node; node = node.parent)
      if (!node.visible) return
    if (
      !regrab.current &&
      e.ray.direction.z < -0.15 &&
      e.intersections.some((hit) => hit.object.name === 'pub-entrance')
    )
      return
    e.stopPropagation()
    if (regrab.current) return regrab.current(e.clientX, e.clientY)
    let returning: gsap.core.Timeline | null = null
    let startX = e.clientX,
      startY = e.clientY
    const origin = model.position.clone()
    const home = model.getWorldPosition(new Vector3())
    const anchor = home.clone()
    const parent = model.parent!
    let yaw = model.rotation.y
    const left = model.getObjectByName('leftLeg')!,
      right = model.getObjectByName('rightLeg')!
    let a = left.rotation.x,
      b = right.rotation.x
    const scene = (e.nativeEvent.target as HTMLElement).closest('.scene')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const rightward = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0)
    const depth = new Vector3(-rightward.z, 0, rightward.x)
    let pitch = Math.max(0.2, camera.matrixWorld.elements[9])
    const point = home.clone()
    let held = false
    let pose: ReturnType<typeof carryPose>
    const lift = { amount: 0 }
    let start = 0
    const wiggle = (time: number) => {
      pose(time - start, lift.amount)
      invalidate()
    }
    function stopLift() {
      gsap.ticker.remove(wiggle)
      gsap.killTweensOf(lift)
    }
    function restore() {
      if (slot?.current === session) slot.current = null
      returning?.kill()
      regrab.current = null
      cleanup.current = null
      if (!held && !returning) return
      stopLift()
      pose(0, 0)
      model.position.copy(origin)
      model.rotation.y = yaw
      left.rotation.x = a
      right.rotation.x = b
      delete model.userData.held
      if (model.name) scene?.removeAttribute('data-away-' + model.name)
      pause?.(false)
      invalidate()
    }
    const session: Pickup = {
      move(x, y) {
        if (!held) {
          if (returning) {
            // Interrupt in place. Keep the original home and route pause.
            returning.kill()
            returning = null
            regrab.current = null
            model.getWorldPosition(anchor)
            anchor.y = home.y
          } else {
            // A walker may have moved while the pointer was still a tap.
            origin.copy(model.position)
            model.getWorldPosition(home)
            anchor.copy(home)
            yaw = model.rotation.y
            a = left.rotation.x
            b = right.rotation.x
            model.userData.held = true
            if (model.name) scene?.setAttribute('data-away-' + model.name, '')
            pause?.(true)
          }
          held = true
          pose = carryPose(body.current, rightward)
          if (reduced) pose(0, 1, true)
          else {
            start = gsap.ticker.time
            gsap.to(lift, { amount: 1, duration: 0.28, ease: 'back.out(1.5)' })
            gsap.ticker.add(wiggle)
          }
        }
        point
          .copy(anchor)
          .addScaledVector(rightward, (x - startX) / camera.zoom)
          .addScaledVector(depth, (y - startY) / (camera.zoom * pitch))
        model.position.copy(parent.worldToLocal(point))
        invalidate()
      },
      end(cancel) {
        if (!held && returning) {
          // A tap can wave without losing progress on the way home.
          returning.resume()
          return
        }
        if (!held || cancel || reduced) return restore()
        stopLift()
        const drop = model.getWorldPosition(point)
        const { points, speed, far } = returnRoute(zone, home, drop)
        const timeline = gsap.timeline({ onComplete: restore })
        returning = timeline
        regrab.current = (x, y) => {
          timeline.pause()
          held = false
          startX = x
          startY = y
          rightward.setFromMatrixColumn(camera.matrixWorld, 0)
          depth.set(-rightward.z, 0, rightward.x)
          pitch = Math.max(0.2, camera.matrixWorld.elements[9])
          slot!.current = session
        }
        const gait = { distance: 0 }
        let distance = 0
        const local = (i: number) =>
          parent.worldToLocal(new Vector3(points[i].x, home.y, points[i].z))
        const heldTime = gsap.ticker.time - start
        const settle = () => {
          pose(heldTime, lift.amount)
          invalidate()
        }
        // Even a flick released before the first animation frame gets a short hop.
        if (lift.amount < 0.5) {
          timeline.to(lift, {
            amount: 0.5,
            duration: 0.08,
            ease: 'power2.out',
            onUpdate: settle,
          })
        }
        timeline.to(lift, {
          amount: 0,
          duration: 0.24,
          ease: 'bounce.out',
          onUpdate: settle,
        })
        timeline.to(
          model.position,
          {
            ...local(0),
            duration: 0.14,
            ease: 'power2.out',
            onUpdate: () => invalidate(),
          },
          '<',
        )
        for (let i = 1; i < points.length; i++) {
          const from = local(i - 1),
            to = local(i)
          const length = from.distanceTo(to)
          if (length < 0.01) continue
          distance += length
          const heading = Math.atan2(to.x - from.x, to.z - from.z)
          timeline.set(model.rotation, { y: heading })
          timeline.to(model.position, {
            x: to.x,
            z: to.z,
            duration: length / speed,
            ease: 'none',
          })
          timeline.to(
            gait,
            {
              distance,
              duration: length / speed,
              ease: 'none',
              onUpdate: () => {
                const swing = Math.sin(gait.distance * (far ? 3 : 6))
                left.rotation.x = swing * (far ? 0.72 : 0.44)
                right.rotation.x = -left.rotation.x
                model.position.y = origin.y + Math.abs(swing) * 0.055
                invalidate()
              },
            },
            '<',
          )
        }
      },
    }
    slot.current = session
    cleanup.current = restore
  }
  return { root: own, body, down }
}
