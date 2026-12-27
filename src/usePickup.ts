import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type RefObject,
} from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import { Raycaster, Vector2, Vector3, type Group } from 'three'
import { gsap } from 'gsap'
import { streetSurfaces, type StreetSurfaces } from './surfaces'
import { landingDust } from './jumpEffects'
import { crossingDelay, groundRoute } from './groundRoute'
import { traversal } from './traversal'
import { pickSeat, type Seat } from './bench'
import { seats } from './districtPlan'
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
  const marker = useRef<Group>(null!)
  const body = useRef<Group>(null!)
  const own = useRef<Group>(null!)
  const world = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  const regrab = useRef<((x: number, y: number) => void) | null>(null)
  const cleanup = useRef<(() => void) | null>(null)
  const dust = useRef<gsap.core.Tween | null>(null)
  useEffect(
    () => () => {
      cleanup.current?.()
      dust.current?.kill()
    },
    [],
  )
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
    const forward = parent.getWorldDirection(new Vector3())
    const parentYaw = Math.atan2(forward.x, forward.z)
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
    const ground = home.clone()
    const hit = new Vector3()
    const ray = new Raycaster()
    const cursor = new Vector2()
    const bounds = (e.nativeEvent.target as HTMLElement).getBoundingClientRect()
    const dog = model.getObjectByName('dog')
    let seat: Seat | undefined
    let surfaces: StreetSurfaces
    function place() {
      point.copy(ground)
      if (surfaces.pick(ray.ray, hit)) {
        // The pointer grips the torso. A wall behind an otherwise clear
        // sidewalk must not pull the feet up to the height of that grip.
        const surface = surfaces.height(hit.x, hit.z)
        if (hit.y > 2 || surface > 0 || surfaces.height(ground.x, ground.z) > 0)
          point.copy(hit)
      }
      seat = pickSeat(seats, ray.ray, point.y, point)
      const floor = seat?.y ?? surfaces.height(point.x, point.z)
      point.y = Math.max(point.y, floor + 0.01)
      marker.current.position.y =
        (Math.max(floor, home.y) + 0.02 - point.y) / own.current.scale.y
      model.position.copy(parent.worldToLocal(point))
    }
    let held = false
    let pose: ReturnType<typeof carryPose>
    const lift = { amount: 0 }
    let start = 0
    const wiggle = (time: number) => {
      place()
      pose(time - start, lift.amount)
      invalidate()
    }
    function stopLift() {
      if (marker.current) marker.current.visible = false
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
      if (dog) dog.position.y = 0
      pose(0, 0)
      body.current?.rotation.set(0, 0, 0)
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
          dust.current?.kill()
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
          if (dog) dog.position.y = 0
          surfaces = streetSurfaces(world)
          marker.current.visible = true
          held = true
          pose = carryPose(body.current, rightward)
          if (reduced) pose(0, 1, true)
          else {
            start = gsap.ticker.time
            gsap.to(lift, { amount: 1, duration: 0.28, ease: 'back.out(1.5)' })
            gsap.ticker.add(wiggle)
          }
        }
        ground
          .copy(anchor)
          .addScaledVector(rightward, (x - startX) / camera.zoom)
          .addScaledVector(depth, (y - startY) / (camera.zoom * pitch))
        cursor.set(
          ((x - bounds.left) / bounds.width) * 2 - 1,
          1 - ((y - bounds.top) / bounds.height) * 2,
        )
        ray.setFromCamera(cursor, camera)
        place()
        invalidate()
      },
      end(cancel) {
        if (!held && returning) {
          // A tap can wave without losing progress on the way home.
          returning.resume()
          return
        }
        if (!held || cancel || (reduced && !seat)) return restore()
        stopLift()
        const drop = model.getWorldPosition(new Vector3())
        const bench = seat
        const sitting = drop.clone()
        if (bench) {
          drop.z += bench.facing * 0.97
          drop.y = home.y
        }
        const { points, speed, far } = returnRoute(zone, home, drop)
        const timeline = gsap.timeline({ onComplete: restore })
        let airborne = false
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
        const route = groundRoute(drop, points, (x, z) =>
          surfaces.staticHeight(x, z),
        )
        const rig = body.current
        rig.rotation.set(0, 0, 0)
        const heldTime = gsap.ticker.time - start
        const settle = () => {
          pose(heldTime, lift.amount)
          model.position.y =
            origin.y +
            Math.max(drop.y - home.y, surfaces.height(drop.x, drop.z))
          invalidate()
        }
        // Even a flick released before the first animation frame gets a short hop.
        if (!bench && lift.amount < 0.5) {
          timeline.to(lift, {
            amount: 0.5,
            duration: 0.08,
            ease: 'power2.out',
            onUpdate: settle,
          })
        }
        if (bench) {
          const amount = { sit: 0 }
          const scale = own.current.scale.y
          const sit = (lowering = false) => {
            const f = amount.sit
            pose(0, 0)
            const y = bench.y - 0.4 * scale
            point.copy(drop).lerp(sitting, lowering ? 1 : f)
            point.y = drop.y + (y - drop.y) * f
            if (dog) dog.position.y = (home.y - point.y) / scale
            model.position.copy(parent.worldToLocal(point))
            left.rotation.x = right.rotation.x = -1.34 * f
            rig.rotation.x = -0.08 * f
            invalidate()
          }
          model.rotation.y = (bench.facing > 0 ? 0 : Math.PI) - parentYaw
          if (reduced) {
            amount.sit = 1
            sit()
          } else {
            const height = rig.position.y
            timeline.to(amount, {
              sit: 1,
              duration: 0.36,
              ease: 'power2.out',
              onUpdate: () => {
                sit(true)
                const remaining = 1 - amount.sit
                rig.position.y = remaining * (height + 0.62)
              },
            })
          }
          timeline.to({}, { duration: 2.4 })
          if (reduced) return
          timeline.to(amount, {
            sit: 0,
            duration: 0.34,
            ease: 'sine.inOut',
            onUpdate: sit,
          })
        } else {
          timeline.to(lift, {
            amount: 0,
            duration: 0.24,
            ease: 'bounce.out',
            onUpdate: settle,
          })
        }
        const settleTime = timeline.duration()
        const height = (x: number, z: number, t: number) =>
          surfaces.height(x, z, t)
        const path = traversal(
          drop,
          route,
          speed,
          height,
          (from, to, start, span) =>
            crossingDelay(from, to, start + settleTime, span, height),
        )
        const progress = { time: 0 }
        timeline.to(progress, {
          time: path.duration,
          duration: path.duration,
          ease: 'none',
          onUpdate: () => {
            const frame = path.sample(progress.time)
            const air = Math.max(0, frame.y - frame.floor)
            if (air > 0.4) airborne = true
            if (airborne && air < 0.065 && frame.floor < 0.25 && !reduced) {
              airborne = false
              dust.current?.kill()
              dust.current = landingDust(
                world,
                point.set(frame.x, home.y + frame.floor, frame.z),
                invalidate,
              )
            }
            const tuck = Math.min(1, air / 0.55)
            const swing = frame.waiting
              ? 0
              : Math.sin(frame.distance * (far ? 3 : 6)) * (1 - tuck)
            model.rotation.y = frame.yaw - parentYaw
            left.rotation.x = swing * (far ? 0.72 : 0.44) - tuck * 0.95
            right.rotation.x = -swing * (far ? 0.72 : 0.44) + tuck * 0.54
            // Keep the motion root on the surface during the vault.
            point.set(frame.x, home.y + frame.floor, frame.z)
            model.position.copy(parent.worldToLocal(point))
            rig.position.y = (air + Math.abs(swing) * 0.055) / model.scale.y
            rig.rotation.x = tuck * 0.36
            invalidate()
          },
        })
      },
    }
    slot.current = session
    cleanup.current = restore
  }
  return { root: own, body, marker, down }
}
