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
import { darts } from './roomPlan'
import { smooth } from './barTrip'

const hits = [
  [0.34, -0.47],
  [-0.25, 0.31],
  [0.08, -0.07],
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
  return (
    <>
      <group
        name="thrower"
        position={[playerX, floor, playerZ]}
        rotation-y={Math.PI / 2}
        scale={playerScale}
      >
        <WinterFigure
          throwingArm={<ThrowingArm />}
          person={{ ...walkers[1], pose: 'walk' }}
        />
      </group>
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
    </>
  )
}

// The dart's origin is its tip. Follow the mitten through the wind-up,
// then use the exact release pose as the start of the flight.
export function animateDarts(
  root: Group,
  room: gsap.core.Timeline,
  invalidate: () => void,
) {
  const player = root.getObjectByName('thrower')!
  const arm = player.getObjectByName('throwing-shoulder')!
  const elbow = player.getObjectByName('throwing-elbow')!
  const head = player.getObjectByName('winter-head')!
  const watcher = root
    .getObjectByName('regular-5')!
    .getObjectByName('winter-head')!
  const game = gsap.timeline({ repeat: -1, repeatDelay: 9 })
  const dartsInPlay = hits.map((_, i) => root.getObjectByName('dart-' + i)!)
  player.getObjectByName('rightArm')!.rotation.x = -0.58
  head.rotation.x = -0.16
  watcher.rotation.y = 0.16
  hits.forEach(([dy, dz], i) => {
    const clock = { time: 0 }
    const dart = dartsInPlay[i]
    game.to(
      clock,
      {
        time: 3,
        duration: 3,
        ease: 'none',
        onUpdate() {
          const t = clock.time
          const pose = throwingArm(t)
          arm.rotation.x = pose.upper
          elbow.rotation.x = pose.elbow
          const { flight, x, y, z, pitch } = dartPose(t, darts, dy, dz)
          head.rotation.x = -0.16 - 0.11 * Math.sin(flight * Math.PI)
          watcher.rotation.y =
            0.16 +
            1.13 * (smooth((t - 1.46) / 0.65) - smooth((t - 2.47) / 0.53))
          watcher.rotation.x = -0.18 * Math.sin(flight * Math.PI)
          dart.visible = t > 0
          dart.scale.setScalar(smooth(t / 0.2))
          dart.position.set(x, y, z)
          dart.rotation.z = pitch
          invalidate()
        },
      },
      i * 4.4,
    )
  })
  const reset = { amount: 0 }
  game.to(
    reset,
    {
      amount: 1,
      duration: 0.32,
      onUpdate() {
        for (const dart of dartsInPlay) dart.scale.setScalar(1 - reset.amount)
        invalidate()
      },
    },
    15,
  )
  room.add(game, 2)
}
