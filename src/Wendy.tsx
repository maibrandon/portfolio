import type { Group } from 'three'
import { Features, FriendLegs } from './FriendModel'
import { ServingGlass, liquid } from './ServingGlass'
import { StaticParts } from './StaticParts'
import { ball, box, cyl, row } from './parts'
import { coat } from './tailoring'
import { servicePose } from './wendyPath'

const hair = '#301c19',
  skin = '#edb58b',
  black = '#211b26'

export function Wendy() {
  return (
    <>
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
  const fill = [0, 1].map((i) => liquid(part('tray-glass-' + i)))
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
  const diners = [0, 1, 2, 3].map((i) => part('diner-' + i))
  return (time: number) => {
    diners.forEach((diner, i) => {
      const beat = (time + i * 3.5 + (i > 1 ? 1.6 : 0)) % 7
      const nod = Math.max(0, Math.sin(Math.PI * Math.min(1, beat / 1.5)))
      diner.rotation.x = 0.12 * nod * Math.sin(beat * 7)
      diner.rotation.y = 0.16 * Math.sin((beat * Math.PI * 2) / 7)
    })
    const p = servicePose(time)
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
      fill[i](p.level)
    }
    tray.position.set(p.tray.x, p.tray.y, p.tray.z)
    tray.rotation.y = p.yaw * (p.carry - p.served) + Math.PI * (1 - p.carry)
  }
}
