import { arrival } from './arrival'
import { useLayoutEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import type { Group } from 'three'
import { gsap } from 'gsap'
import { people, type Person } from './world'
import { service } from './roomPlan'
import {
  barTrip,
  chairOffset,
  firstOrder,
  orderQueue,
  restBetweenOrders,
  smooth,
} from './barTrip'

function rig(root: Group, p: Person) {
  const model = root.getObjectByName('guest-' + p.section)!
  const chair = root.getObjectByName('chair-' + p.name)!
  const part = (id: string) => model.getObjectByName(id)!
  const figure = part('figure'),
    hips = part('hips'),
    shins = part('shins'),
    thighs = part('thighs')
  const left = part('leftLeg'),
    right = part('rightLeg'),
    neck = part('neck')
  const arm = part('leftSleeve'),
    other = part('rightSleeve')
  const armRest = arm.rotation.x,
    headRest = neck.rotation.y,
    hipRest = hips.rotation.y,
    chairRest = chair.rotation.y
  const scale = figure.scale.y
  return {
    p,
    model,
    scale,
    pose(
      active: Person,
      frame: ReturnType<ReturnType<typeof barTrip>['sample']>,
      carry: number,
      reach: number,
    ) {
      const moving = active === p
      const [dx, dz] = chairOffset(p, active)
      const slide = moving ? frame.slide : frame.clear
      const stand = moving ? frame.stand : 0
      const swing = moving ? frame.swing : 0
      chair.position.set(p.x + dx * slide, 0.08, p.z + dz * slide)
      const swivel = moving ? 0 : dx * slide * 0.48
      chair.rotation.y = chairRest + swivel
      model.position.set(
        (moving ? frame.x : p.x) + dx * slide * (1 - stand),
        1.09 + (0.4 * scale - 1.05) * stand + Math.abs(swing) * 0.055,
        (moving ? frame.z : p.z) + dz * slide * (1 - stand),
      )
      model.rotation.y = moving ? frame.angle : -p.x * 0.285 + swivel
      hips.rotation.y = hipRest * (1 - stand)
      shins.position.z = 0.67 * (1 - stand)
      thighs.visible = stand < 0.999
      thighs.scale.z = Math.max(0.001, 1 - stand)
      neck.rotation.y =
        headRest * (1 - stand) -
        swivel * 1.4 -
        (moving ? frame.look * 0.72 - frame.shy * 0.22 : 0)
      neck.rotation.x = moving ? 0.17 * frame.shy : 0
      left.rotation.x = swing * 0.46
      right.rotation.x = -left.rotation.x
      const rest = armRest * (1 - stand) - 0.14 * stand
      arm.rotation.x = moving
        ? (rest - swing * 0.33) * (1 - carry) - carry * 1.37 - reach * 1.96
        : rest
      other.rotation.x = rest + swing * 0.33
    },
  }
}

// A single clock owns the aisle, the movable chairs and Carl's handoff.
// Timeline gaps schedule no renders. No trip repeats while the room is mounted.
export function useBoothWalk(paused: boolean) {
  const root = useRef<Group>(null!)
  const motion = useRef<gsap.core.Timeline | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const group = root.current
    const guests = people.map((p) => rig(group, p))
    const head = group.getObjectByName('carl-head')!,
      serve = group.getObjectByName('carl-serve')!,
      mug = group.getObjectByName('order')!
    const timeline = gsap.timeline({ paused: true })
    const tracy = arrival(group)
    const entrance = { time: 0 }
    timeline.to(
      entrance,
      {
        time: 14,
        duration: 14,
        ease: 'none',
        onUpdate() {
          tracy.place(entrance.time)
          invalidate()
        },
      },
      0,
    )
    motion.current = timeline
    for (const name of orderQueue) {
      const guest = guests.find((g) => g.p.name === name)!
      const trip = barTrip(guest.p, service)
      const drink = group.getObjectByName('drink-' + name)!
      const clock = { time: 0 }
      timeline.to(
        clock,
        {
          time: trip.duration,
          duration: trip.duration,
          ease: 'none',
          onUpdate() {
            const frame = trip.sample(clock.time)
            if (name === 'Ted' && frame.order > -3)
              tracy.glance(frame.look, frame.shy)
            const t = frame.order
            const push = smooth((t - 0.65) / 0.93)
            const grip = smooth((t - 1.88) / 0.62)
            const carry = grip * frame.stand
            const reach =
              smooth((t - 1.38) / 0.48) -
              grip +
              0.32 * grip * (1 - smooth((t - 2.78) / 0.56))
            for (const g of guests) g.pose(guest.p, frame, carry, reach)
            head.rotation.x = 0.24 * Math.sin(Math.PI * smooth(t / 0.82))
            serve.rotation.x =
              -0.48 -
              1.56 * (smooth((t - 0.3) / 0.7) - smooth((t - 1.48) / 0.75))
            // Hold the glass above the lip until the guest has turned away.
            const lower = smooth((t - 2.78) / 0.56)
            const a = frame.angle
            const handX =
              frame.x + guest.scale * (0.54 * Math.sin(a) - 0.23 * Math.cos(a))
            const handZ =
              frame.z + guest.scale * (0.54 * Math.cos(a) + 0.23 * Math.sin(a))
            mug.position.set(
              (service.x + 1.92 - push * 1.05) * (1 - grip) + handX * grip,
              service.top * (1 - lower) +
                (guest.scale * 1.02 - 0.23) * lower +
                0.27 * Math.sin(grip * Math.PI),
              (service.z + 0.36 * push) * (1 - grip) + handZ * grip,
            )
            mug.rotation.y = a * grip
            const settle =
              grip * smooth((1.24 - trip.duration + clock.time) / 0.83)
            drink.visible = frame.slide === 0 || settle >= 1
            mug.position.lerp(drink.position, settle)
            mug.visible = settle < 1
            mug.scale.setScalar(smooth(clock.time / 0.6))
            invalidate()
          },
        },
        name === 'Ted' ? firstOrder : '+=' + restBetweenOrders,
      )
    }
    return () => {
      timeline.kill()
      motion.current = null
    }
  }, [invalidate])
  useLayoutEffect(() => {
    const timeline = motion.current!
    const pref = matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      if (pref.matches) {
        timeline.pause(0, false)
        arrival(root.current).place(4.45, true)
        invalidate()
      } else {
        if (timeline.time() === 0) arrival(root.current).place(0)
        timeline.paused(paused)
      }
    }
    update()
    pref.addEventListener('change', update)
    return () => pref.removeEventListener('change', update)
  }, [paused, invalidate])
  return root
}
