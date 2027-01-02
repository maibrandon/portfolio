import { useLayoutEffect, useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Group, Vector3, CatmullRomCurve3 } from 'three'
import { crowdBatch } from './crowdBatch'
import { WinterCoat } from './Neighbours'
import { ball, row } from './parts'
import { backgroundWalkers, promenade, walkers } from './districtPlan'
import { backgroundStroll, stroll } from './stroll'

const lead = new CatmullRomCurve3([
  new Vector3(0.33, 0.8, 0.38),
  new Vector3(0.38, 0.54, 0.81),
  new Vector3(0.4, 0.59, 1.38),
])
const ginger = '#d47d38',
  cream = '#ffdfac',
  black = '#261812'
function Dog() {
  return (
    <>
      <mesh>
        <tubeGeometry args={[lead, 10, 0.022, 5, false]} />
        <meshBasicMaterial color="#b92430" />
      </mesh>
      <group name="dog" position={[0.4, 0, 1.2]}>
        {ball(0, 0.43, 0, 0.23, 0.23, 0.43, ginger)}
        {ball(0, 0.42, 0.23, 0.231, 0.23, 0.21, cream)}
        {ball(0, 0.56, 0.22, 0.246, 0.1, 0.16, '#d42838')}
        <group name="snout" position={[0, 0.6, 0.24]}>
          {ball(0, 0.11, 0.14, 0.3, 0.27, 0.28, ginger)}
          {ball(0, 0.04, 0.34, 0.19, 0.125, 0.14, cream)}
          {ball(0, 0.09, 0.46, 0.065, 0.047, 0.046, black)}
          {row(2, (i) => (
            <group position-x={i ? 0.16 : -0.16}>
              {ball(0, 0.16, 0.367, 0.035, 0.042, 0.031, black)}
              <mesh position={[0, 0.39, 0.12]}>
                <coneGeometry args={[0.135, 0.31, 5]} />
                <meshStandardMaterial color={ginger} />
              </mesh>
            </group>
          ))}
        </group>
        <group name="tail" position={[0, 0.46, -0.3]}>
          {ball(0, 0.11, -0.1, 0.095, 0.18, 0.1, ginger)}
          {ball(0, 0.25, -0.11, 0.092, 0.105, 0.1, cream)}
        </group>
        {row(4, (i) => (
          <group
            name={'paw' + i}
            position={[i % 2 ? 0.128 : -0.128, 0.32, i < 2 ? 0.21 : -0.21]}
          >
            {ball(0, -0.12, 0, 0.076, 0.18, 0.078, ginger)}
            {ball(0, -0.25, 0.02, 0.08, 0.067, 0.1, cream)}
          </group>
        ))}
      </group>
    </>
  )
}

const parkPair = [
  {
    center: 0,
    lane: -1,
    phase: 6,
    coat: '#635088',
    scarf: '#f7cb77',
    skin: '#cc875a',
  },
  {
    center: 0,
    lane: 1,
    phase: 6,
    coat: '#b74a3c',
    scarf: '#f9e4c5',
    skin: '#e6ac81',
  },
]

function Walker({ index }: { index: number }) {
  const park = index > walkers.length
  const dog = index === walkers.length
  const outfit = dog
    ? {
        center: 0,
        lane: 1,
        phase: 5,
        coat: '#2d6864',
        scarf: '#ffba55',
        skin: '#b46a42',
      }
    : park
      ? parkPair[index - walkers.length - 1]
      : walkers[index]
  const root = useRef<Group>(null!)
  const invalidate = useThree((state) => state.invalidate)
  const animate = useRef<((time: number) => boolean) | null>(null)
  useLayoutEffect(() => {
    const model = root.current
    const joint = (name: string) => model.getObjectByName(name)!.rotation
    const left = joint('leftLeg'),
      right = joint('rightLeg')
    const arm = joint('rightArm'),
      free = joint('leftArm')
    const pet = dog
      ? {
          tail: joint('tail'),
          nose: joint('snout'),
          feet: [0, 1, 2, 3].map((i) => joint('paw' + i)),
        }
      : null
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const refresh = () => invalidate()
    preference.addEventListener('change', refresh)
    animate.current = (seconds) => {
      const t = preference.matches ? 0 : seconds
      const pose = stroll(t + outfit.phase, outfit.lane, dog, 'shop' in outfit)
      model.position.x = outfit.center + pose.x
      model.rotation.y = pose.yaw
      left.x = pose.step * 0.48
      right.x = -left.x
      free.x = -left.x * 0.8
      arm.z = 0.22 + pose.wave
      arm.x = left.x * 0.8
      if (pet) {
        arm.z = 0.2
        arm.x = -1
        pet.tail.z = 0.62 * Math.sin(12 * t)
        pet.nose.x = 1.18 * pose.sniff
        pet.feet.forEach(
          (foot, i) =>
            (foot.x =
              (i === 0 || i === 3 ? 1 : -1) *
              0.62 *
              Math.sin(pose.travel * Math.PI * 4)),
        )
      }
      return !preference.matches
    }
    return () => preference.removeEventListener('change', refresh)
  }, [index, invalidate])
  // Traffic already wakes the street periodically. Only request continuous
  // updates for walkers in view, including a margin for the dog and leash.
  const point = useMemo(() => new Vector3(), [])
  const delay = useRef(0)
  useFrame(({ clock, camera, size }, delta) => {
    if (root.current.userData.held) {
      delay.current += delta
      root.current.visible = true
      return
    }
    const moving = animate.current?.(clock.elapsedTime - delay.current)
    camera.updateMatrixWorld()
    point.copy(root.current.position)
    point.y += 1
    point.project(camera)
    const margin = (dog ? 5 : 3) * camera.zoom
    root.current.visible =
      Math.abs(point.x) < 1 + margin / size.width &&
      Math.abs(point.y) < 1 + margin / size.height
    if (moving && root.current.visible) invalidate()
  })
  return (
    <group
      ref={root}
      userData={{ resident: true }}
      position={[
        0,
        dog || park ? 0.12 : 0.075,
        dog
          ? 21.5
          : park
            ? 31 + outfit.lane * 0.42
            : 'z' in outfit
              ? outfit.z
              : promenade.z + outfit.lane * 0.52,
      ]}
    >
      <group position-y={-0.06}>
        <WinterCoat
          walker={root}
          inPark={park || dog}
          person={{
            ...outfit,
            turn: 0,
            x: 0,
            z: 0,
            size: dog ? 1 : 0.92,
            pose: dog ? 'leash' : 'walk',
          }}
        >
          {dog && <Dog />}
        </WinterCoat>
      </group>
    </group>
  )
}
// All side streets share one clock and one visibility pass.
function BackgroundCrowd() {
  const root = useRef<Group>(null!)
  const roots = useMemo(
    () => backgroundWalkers.map(() => ({ current: null! as Group })),
    [],
  )
  const batch = useRef<ReturnType<typeof crowdBatch> | null>(null)
  const delays = useRef(new Float64Array(backgroundWalkers.length))
  useLayoutEffect(() => {
    const active = crowdBatch(
      root.current,
      roots.map((ref) => ref.current),
    )
    batch.current = active
    return () => active.dispose()
  }, [roots])
  const invalidate = useThree((state) => state.invalidate)
  const point = useMemo(() => new Vector3(), [])
  const touch = useMemo(() => matchMedia('(any-pointer: coarse)'), [])
  const reduced = useRef(false)
  useLayoutEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    reduced.current = preference.matches
    const refresh = () => {
      reduced.current = preference.matches
      invalidate()
    }
    preference.addEventListener('change', refresh)
    return () => preference.removeEventListener('change', refresh)
  }, [invalidate])
  useFrame(({ clock, camera, size }, delta) => {
    const seconds = reduced.current ? 0 : clock.elapsedTime
    camera.updateMatrixWorld()
    let anyVisible = false
    backgroundWalkers.forEach((route, i) => {
      const model = roots[i].current
      if (model.userData.held) {
        delays.current[i] += delta
        model.visible = true
        return
      }
      const pose = backgroundStroll(
        route.to - route.from,
        route.phase,
        route.speed,
        reduced.current ? 0 : seconds - delays.current[i],
      )
      const along = route.from + pose.offset
      if (route.axis === 'x') {
        model.position.set(along, 0.06, route.fixed)
        model.rotation.y = Math.PI / 2 - pose.blend * Math.PI
      } else {
        model.position.set(route.fixed, 0.06, along)
        model.rotation.y = pose.blend * Math.PI
      }
      point.copy(model.position)
      point.y += 1
      point.project(camera)
      const margin = 3 * camera.zoom
      model.visible =
        Math.abs(point.x) < 1 + margin / size.width &&
        Math.abs(point.y) < 1 + margin / size.height
      if (!model.visible) return
      anyVisible = true
      // Give tiny distant figures a finger-sized target without swallowing
      // neighbouring streets or the whole drag surface at overview zoom.
      const hit = model.getObjectByName('winter-hit')!
      const width = touch.matches
        ? Math.max(1, Math.min(3, 34 / (camera.zoom * route.size)))
        : 1
      hit.scale.set(width, Math.max(1, width / 2), width)
      const joint = (name: string) => model.getObjectByName(name)!.rotation
      const left = joint('leftLeg')
      left.x = pose.step * 0.48
      joint('rightLeg').x = -left.x
      joint('leftArm').x = -left.x * 0.8
      joint('rightArm').x = left.x * 0.8
    })
    batch.current?.update()
    if (!reduced.current && anyVisible) invalidate()
  })
  return (
    <group ref={root} userData={{ resident: true }}>
      {backgroundWalkers.map((route, i) => (
        <group key={i} ref={roots[i]} name={'pedestrian-' + i}>
          <group position-y={-0.06}>
            <WinterCoat
              crowd
              walker={roots[i]}
              person={{ ...route, x: 0, z: 0, turn: 0, pose: 'walk' }}
            />
          </group>
        </group>
      ))}
    </group>
  )
}
export function Strollers() {
  return (
    <>
      {row(walkers.length + 1 + parkPair.length, (i) => (
        <Walker index={i} />
      ))}
      <BackgroundCrowd />
    </>
  )
}
