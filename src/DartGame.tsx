import {
  throwingArm,
  dartPose,
  shoulder,
  upperLength,
  foreLength,
} from './dartThrow'
import type { Group } from 'three'
import { gsap } from 'gsap'
import { ball, box, cyl } from './parts'
import { walkers } from './districtPlan'
import { WinterFigure } from './Neighbours'
import { darts, wallOpacity } from './roomPlan'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { smooth } from './barTrip'

const hits = [
  [0.34, -0.47],
  [-0.25, 0.31],
  [0.08, -0.07],
  [0.76, 0.16],
  [-0.52, -0.53],
  [0.21, 0.62],
  [-0.85, 0.09],
  [0.51, 0.43],
  [-0.29, -0.74],
  [0.02, 0.86],
  [0.65, -0.22],
]
const { playerX, playerZ, playerScale, floor } = darts
const restPose = throwingArm(0)
function ThrowingArm() {
  const { coat, scarf } = walkers[1]
  return (
    <group
      name="throwing-shoulder"
      position={[shoulder.x, shoulder.y, 0]}
      rotation-x={restPose.upper}
    >
      {ball(0.045, -upperLength / 2, 0, 0.14, 0.23, 0.126, coat)}
      <group
        name="throwing-elbow"
        position-y={-upperLength}
        rotation-x={restPose.elbow}
      >
        {ball(0, -0.103, 0, 0.105, 0.207, 0.105, coat)}
        {cyl(0, -0.217, 0, 0.108, 0.06, scarf)}
        {ball(0, -foreLength, 0, 0.113, 0.127, 0.112, scarf)}
      </group>
    </group>
  )
}

export function DartGame() {
  const projectiles = useRef<Group>(null!)
  useFrame(({ camera }) => {
    const boardVisible = wallOpacity(camera.matrixWorld.elements, -Math.PI / 2) > 0.5
    for (const dart of projectiles.current.children) {
      dart.visible = !!dart.userData.active && (!dart.userData.landed || boardVisible)
    }
  })
  return (
    <>
      <group
        name="thrower"
        onClick={(e) => {
          if (e.delta > 5) return
          e.stopPropagation()
          e.eventObject.userData.throwDart?.()
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          document.body.style.cursor = ''
        }}
        position={[playerX, floor, playerZ]}
        rotation-y={Math.PI / 2}
        scale={playerScale}
      >
        <WinterFigure
          throwingArm={<ThrowingArm />}
          person={{ ...walkers[1], pose: 'walk' }}
        />
      </group>
      <group ref={projectiles}>
        {hits.map(([, offset], i) => (
          <group key={offset} name={'dart-' + i} visible={false}>
            <group rotation-z={Math.PI / 2}>
              {cyl(0, 0.09, 0, 0.016, 0.18, '#e2d9b9')}
              {cyl(0, 0.24, 0, 0.045, 0.18, '#edb657')}
              {cyl(0, 0.41, 0, 0.021, 0.19, '#f8eacd')}
            </group>
            {box(-0.52, 0, 0, 0.2, 0.18, 0.018, '#ef4338')}
            {box(-0.52, 0, 0, 0.2, 0.018, 0.18, '#ef4338')}
            {box(-0.58, 0, 0, 0.028, 0.19, 0.021, '#ffdb85')}
          </group>
        ))}
      </group>
    </>
  )
}

// The dart's origin is its tip. Follow the mitten through the wind-up,
// then use the exact release pose as the start of the flight.
export function animateDarts(
  root: Group,

  invalidate: () => void,
) {
  const player = root.getObjectByName('thrower')!
  const arm = player.getObjectByName('throwing-shoulder')!
  const elbow = player.getObjectByName('throwing-elbow')!
  const head = player.getObjectByName('winter-head')!
  const watcher = root
    .getObjectByName('regular-5')!
    .getObjectByName('winter-head')!
  const dartsInPlay = hits.map((_, i) => root.getObjectByName('dart-' + i)!)
  player.getObjectByName('rightArm')!.rotation.x = -0.58
  head.rotation.x = -0.16
  watcher.rotation.y = 0.16
  let count = 0,
    queued = 0,
    busy = false,
    reduced = false,
    paused = true
  let tween: gsap.core.Tween
  function schedule(delay: number) {
    tween = gsap
      .delayedCall(delay, () => start(false))
      .paused(paused || reduced)
  }
  function start(manual: boolean) {
    busy = true
    // Ten on the board and one spare for the flight.
    const i = count % hits.length
    const [dy, dz] = hits[i]
    const dart = dartsInPlay[i]
    const clock = { time: 0 }
    function render(t: number) {
      const pose = throwingArm(t)
      arm.rotation.x = pose.upper
      elbow.rotation.x = pose.elbow
      const { flight, x, y, z, pitch } = dartPose(t, darts, dy, dz)
      head.rotation.x = -0.16 - 0.11 * Math.sin(flight * Math.PI)
      watcher.rotation.y =
        0.16 + 1.13 * (smooth((t - 1.46) / 0.65) - smooth((t - 2.47) / 0.53))
      watcher.rotation.x = -0.18 * Math.sin(flight * Math.PI)
      dart.userData.active = t > 0
      dart.userData.landed = flight === 1
      dart.scale.setScalar(smooth(t / 0.2))
      dart.position.set(x, y, z)
      dart.rotation.z = pitch
      if (flight === 1) dartsInPlay[(i + 1) % hits.length].userData.active = false
      invalidate()
    }
    function finish() {
      count++
      busy = false
      if (queued > 0) {
        queued--
        start(true)
      } else schedule(count % 3 === 0 ? 13 : 1.4)
    }
    if (reduced) {
      render(3)
      finish()
      return
    }
    tween = gsap.to(clock, {
      time: 3,
      duration: manual ? 1.18 : 3,
      ease: 'none',
      onUpdate: () => render(clock.time),
      onComplete: finish,
    })
  }
  player.userData.throwDart = () => {
    if (paused) return
    if (busy) {
      queued++
      tween.duration(1.18)
      return
    }
    tween.kill()
    start(true)
  }
  schedule(2)
  return {
    update(stop: boolean, still: boolean) {
      paused = stop
      reduced = still
      if (still && busy) {
        queued = 0
        tween.progress(1)
      }
      tween.paused(paused || reduced)
    },
    dispose() {
      tween.kill()
      delete player.userData.throwDart
    },
  }
}
