import { serverRig } from './Wendy'
import { servicePeriod } from './wendyPath'
import { entranceDuration } from './tracyPath'
import { animateDarts } from './DartGame'
import { barService, counterPosition } from './barService'
import { liquid } from './ServingGlass'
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
  makeRoom,
  round,
  regularDrinks,
  regularSip,
  regularSipDuration,
  sipDuration,
  sipPose,
  turn,
  orderQueue,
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
    hipRest = hips.rotation.y
  const scale = figure.scale.y
  const drink = root.getObjectByName('drink-' + p.name)!
  const home = drink.position.clone()
  const fill = liquid(drink)
  const yaw = -p.x * 0.285
  const handX = p.x - 0.32 * scale * Math.cos(yaw)
  const handZ = p.z + 0.32 * scale * Math.sin(yaw)
  const handle = Math.atan2(handZ - home.z, home.x - handX)
  drink.rotation.set(0, handle, 0, 'YXZ')
  const armZ = arm.rotation.z
  return {
    drink,
    fill,
    handle,
    respond(partner: Person, t: number, speaking: boolean) {
      const look = smooth(t / 0.62) - smooth((t - 3.6) / 0.8)
      const target = Math.atan2(partner.x - p.x, partner.z - p.z)
      const glance = turn(yaw + headRest, target, 1) - yaw - headRest
      neck.rotation.y =
        headRest + look * Math.max(-0.65, Math.min(0.65, glance))
      const beat = t - (speaking ? 0.75 : 2.2)
      const emphasis = smooth(beat / 0.42) - smooth((beat - 0.96) / 0.56)
      neck.rotation.x =
        emphasis * (speaking ? -0.085 : 0.12 * Math.sin(beat * 8))
      other.rotation.x = armRest - (speaking ? 0.44 : 0.16) * emphasis
    },
    sip(time: number, remaining: number) {
      const { lift, tilt, level } = sipPose(time, remaining)
      const forward = 0.52 * scale + 0.12 * tilt
      const lateral = -0.13 * scale
      drink.position
        .set(
          p.x + forward * Math.sin(yaw) + lateral * Math.cos(yaw),
          1.09 + scale - 0.5 + 0.12 * tilt,
          p.z + forward * Math.cos(yaw) - lateral * Math.sin(yaw),
        )
        .lerp(home, 1 - lift)
      drink.rotation.set(-0.68 * tilt, turn(handle, yaw, lift), 0, 'YXZ')
      arm.rotation.x = armRest * (1 - lift) - 1.87 * lift - 0.12 * tilt
      arm.rotation.z = armZ * (1 - lift)
      neck.rotation.x = 0.12 * lift - 0.18 * tilt
      neck.rotation.y = headRest * (1 - lift) - 0.18 * lift
      fill(level)
    },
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
      const helper = moving ? null : makeRoom(p, active, frame.elapsed, scale)
      const { x, z, angle, stand, swing } = helper ?? frame
      const slide = frame.slide
      chair.position.set(p.x + dx * slide, 0.08, p.z + dz * slide)
      const lift = moving ? 0.14 * frame.rise * (1 - stand) : 0
      model.position.set(
        x,
        1.09 + lift + (0.4 * scale - 1.05) * stand + swing * swing * 0.05,
        z,
      )
      model.rotation.y = angle
      hips.rotation.y = helper?.legYaw ?? hipRest * (1 - frame.stand)
      // Bend at the hip with a rigid shin. Keep the knee attached to
      // the thigh as the shoes settle onto the floor.
      const drop = moving
        ? ((1.05 / scale - 0.4) * (1 - stand) + lift / scale) * frame.rise
        : 0
      const reachZ =
        helper?.legReach ?? Math.sqrt(0.67 ** 2 - drop ** 2) * (1 - frame.shift)
      shins.position.set(0, -drop, reachZ)
      const bend = Math.atan2(drop, reachZ)
      thighs.rotation.x = bend
      thighs.position.set(
        0,
        0.53 * (1 - Math.cos(bend)),
        -0.53 * Math.sin(bend),
      )
      thighs.scale.z = Math.max(0.001, Math.hypot(reachZ, drop) / 0.67)
      thighs.visible = stand < 0.999
      const lean = moving ? frame.lean * 0.14 : 0
      figure.rotation.x = lean
      figure.position.z = -0.53 * Math.sin(lean)
      hips.rotation.x = -lean
      hips.position.z = 0.53 * Math.sin(lean)
      hips.position.y = 0.53 * (1 - Math.cos(lean))
      neck.rotation.y =
        headRest * (1 - stand) + (moving ? frame.tedYaw - frame.shy * 0.22 : 0)
      neck.rotation.x = moving ? 0.17 * frame.shy : 0
      left.rotation.x = swing * 0.46
      right.rotation.x = -left.rotation.x
      const rest = armRest * (1 - stand) - 0.14 * stand
      arm.rotation.x = moving
        ? (rest - swing * 0.33) * (1 - carry) - carry * 1.37 - reach * 1.96
        : rest - swing * 0.33
      other.rotation.x = rest + swing * 0.33
    },
  }
}

// A single clock owns the aisle, the movable chairs and Carl's handoff.
// The guests order once per visit. Wendy continues her rounds.
export function useBoothWalk(paused: boolean) {
  const root = useRef<Group>(null!)
  const game = useRef<ReturnType<typeof animateDarts> | null>(null)
  const motion = useRef<gsap.core.Timeline | null>(null)
  const invalidate = useThree((s) => s.invalidate)
  useLayoutEffect(() => {
    const group = root.current
    const guests = people.map((p) => rig(group, p))
    const carl = barService(group)
    const { mug } = carl
    const timeline = gsap.timeline({ paused: true })
    const tracy = arrival(group)
    const entrance = { time: 0 }
    timeline.to(
      entrance,
      {
        time: entranceDuration,
        duration: entranceDuration,
        ease: 'none',
        onUpdate() {
          tracy.place(entrance.time)
          invalidate()
        },
      },
      0,
    )
    animateRegulars(group, timeline, invalidate)
    const serve = serverRig(group)
    const shift = { time: 0 }
    serve(0)
    timeline.to(
      shift,
      {
        time: servicePeriod,
        duration: servicePeriod,
        repeat: -1,
        ease: 'none',
        onUpdate() {
          serve(this.totalTime())
          invalidate()
        },
      },
      0,
    )
    game.current = animateDarts(group, invalidate)
    motion.current = timeline
    let start = 0
    for (const [index, name] of orderQueue.entries()) {
      const wipes = { time: 0 }
      timeline.to(
        wipes,
        {
          time: 5,
          duration: 5,
          ease: 'none',
          onUpdate() {
            carl.wipe(wipes.time, index === 0 ? 0.49 : 0)
            invalidate()
          },
        },
        start + (index === 0 ? 0.6 : index === 4 ? 16 : 11),
      )
      const { sips, departure } = round(index)
      // Leave the neck and hands free for sips, chair moves and walks.
      for (let at = 0.25; at + 4.4 < departure; at += 8.5) {
        const available = guests.filter(
          (g) =>
            !sips.some(
              (s) =>
                s.name === g.p.name &&
                s.start < at + 4.4 &&
                s.start + sipDuration > at,
            ),
        )
        if (available.length < 2) continue
        const i = (index + Math.floor(at / 8.5)) % available.length
        const a = available[i],
          b = available[(i + 1) % available.length]
        const beat = { time: 0 }
        timeline.to(
          beat,
          {
            time: 4.4,
            duration: 4.4,
            ease: 'none',
            onUpdate() {
              a.respond(b.p, beat.time, true)
              b.respond(a.p, beat.time, false)
              invalidate()
            },
          },
          start + at,
        )
      }
      for (const sip of sips) {
        const friend = guests.find((g) => g.p.name === sip.name)!
        const timer = { time: 0 }
        if (sip.first) friend.fill(sipPose(0, sip.remaining).level)
        timeline.to(
          timer,
          {
            time: sipDuration,
            duration: sipDuration,
            ease: 'none',
            onUpdate() {
              friend.sip(timer.time, sip.remaining)
              invalidate()
            },
          },
          start + sip.start,
        )
      }
      start += departure
      const guest = guests.find((g) => g.p.name === name)!
      const trip = barTrip(guest.p, service)
      const meet = start + trip.meet - entranceDuration
      if (name === 'Ted') {
        const visit = { time: 0 }
        const duration = meet + 18 + 9 * 34 + regularSipDuration
        timeline.to(
          visit,
          {
            time: duration,
            duration,
            ease: 'none',
            onUpdate() {
              tracy.settle(visit.time, meet)
              invalidate()
            },
          },
          entranceDuration,
        )
      }
      const { drink } = guest
      const clock = { time: 0 }
      timeline.to(
        clock,
        {
          time: trip.duration,
          duration: trip.duration,
          ease: 'none',
          onUpdate() {
            const frame = trip.sample(clock.time)
            const t = frame.order
            const counter = counterPosition(t)
            const grip = smooth((t - 1.88) / 0.62)
            const carry = grip * frame.stand
            const reach =
              smooth((t - 1.38) / 0.48) -
              grip +
              0.32 * grip * (1 - smooth((t - 2.78) / 0.56))
            for (const g of guests) g.pose(guest.p, frame, carry, reach)
            if (t >= -2.6 && t <= 2.35) carl.pour(t)
            if (name === 'Ted')
              counter.z -= 0.49 * (1 - smooth((t + 3.45) / 0.72))
            // Hold the glass above the lip until the guest has turned away.
            const lower = smooth((t - 2.78) / 0.56)
            const a = frame.angle
            const handX =
              frame.x + guest.scale * (0.54 * Math.sin(a) - 0.23 * Math.cos(a))
            const handZ =
              frame.z + guest.scale * (0.54 * Math.cos(a) + 0.23 * Math.sin(a))
            mug.position.set(
              counter.x * (1 - grip) + handX * grip,
              counter.y * (1 - lower) +
                (guest.scale * 1.02 - 0.23) * lower +
                0.27 * Math.sin(grip * Math.PI),
              counter.z * (1 - grip) + handZ * grip,
            )

            const settle =
              grip * smooth((1.24 - trip.duration + clock.time) / 0.83)
            mug.rotation.y = turn(
              turn(Math.PI / 2, a, grip),
              guest.handle,
              settle,
            )
            guest.fill(settle >= 1 ? 1 : 0)
            drink.visible = settle < 0.55 || settle >= 1
            mug.position.lerp(drink.position, settle)
            mug.visible = settle < 1

            invalidate()
          },
        },
        start,
      )
      start += trip.duration
    }
    return () => {
      game.current?.dispose()
      timeline.kill()
      motion.current = null
    }
  }, [invalidate])
  useLayoutEffect(() => {
    const timeline = motion.current!
    const pref = matchMedia('(prefers-reduced-motion: reduce)')
    function update() {
      game.current?.update(paused, pref.matches)
      if (pref.matches) {
        timeline.pause(0, false)
        arrival(root.current).place(4.45, true)
        invalidate()
      } else {
        if (timeline.time() === 0) arrival(root.current).place(0)
        timeline.paused(paused || document.hidden)
      }
    }
    update()
    pref.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      pref.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [paused, invalidate])
  return root
}

// Share the room clock so hover, open sections and reduced motion pause everyone.
function animateRegulars(
  group: Group,
  timeline: gsap.core.Timeline,
  invalidate: () => void,
) {
  regularDrinks.forEach(({ tenths, first, interval }, index) => {
    if (index === 2 || index === 3) return // Wendy supplies these glasses.
    const patron = group.getObjectByName('regular-' + index)!
    const left = patron.getObjectByName('leftArm')!,
      right = patron.getObjectByName('rightArm')!
    const pint = patron.getObjectByName('pint')!
    const fill = liquid(pint)
    function pose(time: number, remaining: number) {
      const { lift, tilt, level } = regularSip(time, remaining)
      left.rotation.x = right.rotation.x = -1.82 - 0.23 * lift - 0.1 * tilt
      pint.position.set(
        0,
        1.125 + 0.094 * lift + 0.022 * tilt,
        0.46 + 0.025 * tilt,
      )
      pint.rotation.x = -0.59 * tilt
      fill(level)
    }
    pose(0, tenths)
    for (let i = 0; i < tenths; i++) {
      const clock = { time: 0 }
      timeline.to(
        clock,
        {
          time: regularSipDuration,
          duration: regularSipDuration,
          ease: 'none',
          onUpdate() {
            pose(clock.time, tenths - i)
            invalidate()
          },
        },
        first + i * interval,
      )
    }
  })
}
