import type { Group } from 'three'
import { Features, FriendLegs } from './FriendModel'
import { ServingGlass, liquid } from './ServingGlass'
import { StaticParts } from './StaticParts'
import { ball, box, cyl, row } from './parts'
import { coat } from './tailoring'
import { diningTables } from './roomPlan'
import { servicePose, station } from './wendyPath'

const hair = '#301c19',
  skin = '#edb58b',
  black = '#211b26'

export function Wendy() {
  return (
    <>
      <group position={[station.x, station.top, station.z]}>
        <StaticParts>
          {cyl(0, 0.42, -0.6, 0.105, 0.84, '#be8740')}
          {box(0, 0.83, -0.6, 0.68, 0.14, 0.16, '#dba957')}
          {row(2, (i) => (
            <group position-x={i ? 0.22 : -0.22}>
              {box(0, 0.83, -0.3, 0.1, 0.1, 0.66, '#bd843b')}
              {cyl(0, 0.755, 0, 0.043, 0.16, '#dbac57')}
            </group>
          ))}
        </StaticParts>
        {row(2, (i) => (
          <group position-x={i ? 0.22 : -0.22}>
            <group name={'pull-' + i} position={[0, 0.84, -0.6]}>
              {cyl(0, 0.13, 0, 0.03, 0.26, '#dda855')}
              {ball(0, 0.31, 0, 0.08, 0.15, 0.08, '#6c2920')}
            </group>
            <group name={'flow-' + i} position-y={0.675} visible={false}>
              {cyl(0, -0.5, 0, 0.024, 1, '!#ffbe46')}
            </group>
          </group>
        ))}
      </group>
      <group name="wendy" scale={1.55}>
        <FriendLegs barney={false} pants="#302839" />
        <StaticParts>
          <mesh geometry={coat}>
            <meshStandardMaterial color={black} />
          </mesh>
          {box(0, 0.61, 0.23, 0.42, 0.35, 0.04, '#56434a')}
          {box(0, 0.77, 0.24, 0.55, 0.05, 0.05, '#90706a')}
          {ball(0, 1.22, 0.17, 0.16, 0.16, 0.075, skin)}
          {ball(0, 1.083, 0.234, 0.035, 0.046, 0.025, '#ffc571')}
        </StaticParts>
        <group name="wendy-head" position-y={1.57}>
          <StaticParts>
            <Features skin={skin} hair={hair} />
            {ball(0, 0.11, -0.11, 0.433, 0.393, 0.38, hair)}
            {ball(0, 0.17, -0.421, 0.21, 0.2, 0.15, '#462924')}
            {row(7, (i) => {
              const a = (i - 3) * 0.51
              return (
                <group
                  position={[0.39 * Math.sin(a), -0.18, -0.35 * Math.cos(a)]}
                >
                  {ball(0, 0, 0, 0.108, 0.425, 0.126, hair)}
                </group>
              )
            })}
            {row(2, (i) => (
              <group
                rotation-z={i ? -0.8 : 0.8}
                position={[i ? 0.178 : -0.178, 0.269, 0.225]}
              >
                {ball(0, 0, 0, 0.23, 0.1, 0.154, i ? hair : '#422521')}
              </group>
            ))}
          </StaticParts>
        </group>
        {row(2, (i) => (
          <group
            name={'server-arm-' + i}
            position={[i ? 0.285 : -0.285, 1.1, 0]}
          >
            {ball(0, -0.19, 0, 0.105, 0.29, 0.11, black)}
            {ball(0, -0.51, 0, 0.098, 0.12, 0.098, skin)}
          </group>
        ))}
        <group name="notepad" position={[0, 1.09, 0.51]} rotation-x={0.56}>
          {box(0, 0, 0, 0.34, 0.39, 0.036, '#fff1cd')}
          {box(0, 0.17, 0, 0.35, 0.045, 0.045, '#92442a')}
          <group name="pencil" rotation-z={-0.8}>
            {cyl(0, 0, 0, 0.018, 0.31, '#e79e27')}
          </group>
        </group>
      </group>
      <group name="abandoned">
        <ServingGlass empty />
      </group>
      <group name="service-tray">
        {cyl(0, 0.03, 0, 0.5, 0.06, '#bf8e4d')}
        {cyl(0, 0.064, 0, 0.46, 0.015, black)}
        {row(2, (i) => (
          <group
            name={'tray-glass-' + i}
            position={[i ? 0.22 : -0.22, 0.075, 0]}
            rotation-y={i ? Math.PI : 0}
            scale={0.85}
          >
            <ServingGlass />
          </group>
        ))}
      </group>
    </>
  )
}

export function serverRig(root: Group) {
  const part = (name: string) => root.getObjectByName(name)!
  const model = part('wendy'),
    tray = part('service-tray')
  const empty = part('abandoned')
  const glasses = [0, 1].map((i) => part('tray-glass-' + i))
  const fill = glasses.map(liquid)
  const tapHandles = [part('pull-0'), part('pull-1')]
  const streams = [part('flow-0'), part('flow-1')]
  const carl = part('carl-head').parent!
  const home = carl.position.clone(),
    rest = carl.rotation.y
  const sleeves = [part('carl-rest'), part('carl-serve')]
  const feet = ['leftLeg', 'rightLeg'].map((name) =>
    carl.getObjectByName(name)!,
  )
  const customers = [part('regular-2'), part('regular-3')]
  const dinersArms = [2, 3].map((i) =>
    ['leftArm', 'rightArm'].map((name) =>
      part('regular-' + i).getObjectByName(name)!,
    ),
  )
  let atStation = false
  const head = part('wendy-head'),
    pad = part('notepad'),
    pencil = part('pencil')
  const legs = ['leftLeg', 'rightLeg'].map((name) =>
    model.getObjectByName(name)!,
  )
  const arms = [part('server-arm-0'), part('server-arm-1')]
  const guests = [2, 3].map((i) =>
    part('regular-' + i).getObjectByName('winter-head')!,
  )
  const diners = Array.from({ length: diningTables.length * 2 }, (_, i) =>
    part('diner-' + i),
  )
  return (time: number) => {
    diners.forEach((diner, i) => {
      const beat = (time + i * 3.5 + Math.floor(i / 2) * 1.6) % 7
      const nod = Math.max(0, Math.sin(Math.PI * Math.min(1, beat / 1.5)))
      diner.rotation.x = 0.12 * nod * Math.sin(beat * 7)
      diner.rotation.y = 0.16 * Math.sin((beat * Math.PI * 2) / 7)
    })
    const p = servicePose(time)
    // The other orders own Carl outside this gap, including during replay.
    if (p.walk > 0 || atStation) {
      atStation = p.walk > 0
      const step = Math.sin(6 * Math.PI * p.walk)
      carl.position.set(
        home.x + (station.x - home.x) * p.walk,
        0.075 * step * step,
        home.z + (station.z - 1.55 - home.z) * p.walk,
      )
      carl.rotation.y = rest * (1 - Math.min(1, p.walk * 5)) - 0.32 * p.pass
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1
        feet[i].rotation.x = side * step * 0.49
        const arm = sleeves[i]
        arm.rotation.set(
          -0.48 - side * step * 0.3 - 1.84 * p.pull - 1.43 * p.pass,
          -side * (0.35 * p.pull + 0.2 * p.pass),
          side * 0.2 * (1 - p.pull - p.pass),
          'YXZ',
        )
        arm.scale.y = 1 + 0.36 * p.pull + 0.52 * p.pass
      }
    }
    model.position.set(p.x, 0.015 + 0.06 * p.step * p.step, p.z)
    model.rotation.y = p.yaw
    head.rotation.x = p.writing * 0.33
    pad.scale.setScalar(p.writing)
    pencil.position.set(0.09 + 0.045 * Math.sin(time * 17), 0.04, -0.04)
    const hold = p.writing + p.reach
    empty.position.set(p.empty.x, p.empty.y, p.empty.z)
    const target = p.clearingReach ? p.empty : p.tray
    const dy = target.y - model.position.y - 1.55 * 1.1 - 0.08
    const dz = Math.hypot(target.x - p.x, target.z - p.z)
    const reach = Math.hypot(dy, dz)
    const angle = Math.atan2(dz, -dy)
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      legs[i].rotation.x = side * p.step * 0.5
      arms[i].rotation.set(
        -side * p.step * 0.34 * (1 - hold) - 1.53 * p.writing - angle * p.reach,
        -side * (0.29 * p.writing + 0.21 * p.reach),
        0,
        'YXZ',
      )
      arms[i].scale.y = 1 + (reach / (1.55 * 0.51) - 1) * p.reach
      guests[i].rotation.y = side * p.nod * 0.6
      guests[i].rotation.x = 0.09 * p.nod * Math.sin(time * 7)
      tapHandles[i].rotation.x = -0.86 * p.pull
      streams[i].visible = p.pour > 0 && p.pour < 1
      streams[i].scale.y = 0.675 - 0.075 - 0.85 * (0.042 + 0.46 * p.pour)
      const { grasp, lift, tilt, level } = p.sips[i]
      const lean = 0.38 * (grasp - lift)
      customers[i].rotation.x = lean
      customers[i].position.z = -0.54 * Math.sin(lean)
      const glass = glasses[i]
      glass.position.set(
        side * (0.22 + 0.89 * lift),
        0.075 + 0.38 * lift,
        0.27 * lift,
      )
      glass.rotation.z = -side * 0.62 * tilt
      for (let j = 0; j < 2; j++) {
        const arm = dinersArms[i][j]
        arm.rotation.x = -1.23 - 0.43 * grasp - 0.2 * lift - 0.08 * tilt
        arm.scale.y = 1 + 0.68 * (grasp - lift)
        arm.rotation.y =
          (j ? -1 : 1) * (0.43 - 0.27 * (grasp - lift)) + side * 0.15 * grasp
      }
      fill[i](level)
    }
    tray.position.set(p.tray.x, p.tray.y, p.tray.z)
    tray.rotation.y = p.yaw * (p.carry - p.served) + Math.PI * (1 - p.carry)
  }
}
