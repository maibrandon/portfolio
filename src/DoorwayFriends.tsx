import { PlacementMarker } from './PlacementMarker'
import { usePickup } from './usePickup'
import { friends } from './districtPlan'
import { ball, cyl, row } from './parts'
import { StaticParts } from './StaticParts'
import { useGreeting } from './useGreeting'

import { coat, jacket, pullover, suit, navy } from './tailoring'

function Outfit({ barney }: { barney: boolean }) {
  return (
    <>
      <mesh geometry={coat} castShadow receiveShadow>
        <meshStandardMaterial
          map={barney ? jacket : pullover}
          emissiveMap={barney ? jacket : pullover}
          emissive="#fff4e8"
          emissiveIntensity={0.36}
        />
      </mesh>
      {barney &&
        row(2, (i) =>
          ball(0, 0.69 + i * 0.09, 0.235, 0.022, 0.022, 0.012, '#25232b'),
        )}
    </>
  )
}
function Face({ barney }: { barney: boolean }) {
  const skin = barney ? '#f4be8c' : '#d99666'
  const hair = barney ? '#b27839' : '#271b1a'
  return (
    <StaticParts>
      {ball(0, 0, 0, 0.385, 0.395, 0.371, skin)}
      {row(2, (i) => (
        <group position-x={i ? 0.144 : -0.144}>
          {ball(0, -0.04, 0.342, 0.032, 0.047, 0.023, '#251917')}
          {ball(-0.008, -0.022, 0.362, 0.009, 0.011, 0.005, '!#fff6df')}
          <group
            rotation-y={i ? 0.41 : -0.41}
            position-z={i && barney ? 0.326 : 0.335}
          >
            <group
              position-y={barney && i ? 0.104 : 0.068}
              rotation-z={i ? -0.12 : 0.12}
            >
              {ball(0, 0, 0, 0.058, 0.015, 0.013, hair)}
            </group>
          </group>
          {ball(i ? 0.24 : -0.24, -0.044, 0, 0.046, 0.072, 0.067, skin)}
        </group>
      ))}
      {ball(0, -0.088, 0.359, 0.036, 0.028, 0.03, skin)}
      <mesh
        position={[0, -0.117, 0.354]}
        rotation-z={Math.PI + (barney ? 0.39 : 0.24)}
        rotation-x={0.44}
      >
        <torusGeometry args={[0.073, 0.011, 5, 12, Math.PI - 0.48]} />
        <meshBasicMaterial color="#8c4132" />
      </mesh>
      {ball(0, 0.108, -0.098, 0.403, 0.35, 0.333, hair)}
      {row(2, (i) =>
        ball(i ? 0.343 : -0.343, 0.139, -0.014, 0.06, 0.152, 0.19, hair),
      )}
      {barney
        ? row(6, (i) => (
            <group
              position={[
                (i - 2.5) * 0.093,
                0.37 - 0.012 * (i - 2) ** 2,
                0.205 - 0.011 * (i - 2) ** 2,
              ]}
              rotation-z={-0.98}
            >
              {ball(
                0,
                0,
                0,
                0.095,
                0.193,
                0.112,
                i % 2 ? '#c18b48' : '#cd9852',
              )}
              {ball(-0.033, 0.02, 0.093, 0.019, 0.122, 0.017, '#e9b66e')}
            </group>
          ))
        : row(14, (i) => (
            <group
              position={[
                Math.cos(i * 2.4) * 0.284,
                0.306 + (i % 3) * 0.038,
                Math.sin(i * 2.4) * 0.237,
              ]}
              rotation-z={-0.48 + 0.38 * Math.sin(i)}
            >
              {ball(
                0,
                0,
                0,
                0.133,
                0.171,
                0.142,
                i % 3 ? '#281d1c' : '#382524',
              )}
              {ball(0.057, 0.077, 0.02, 0.079, 0.13, 0.098, '#30201f')}
            </group>
          ))}
    </StaticParts>
  )
}

function Friend({ name }: { name: keyof typeof friends }) {
  const { root, body, marker, down } = usePickup('shops')
  const barney = name === 'Barney'
  const { x, z, turn, size } = friends[name]
  const { torso, head, mitten, greet } = useGreeting(false)
  return (
    <group
      ref={root}
      userData={{ resident: true }}
      name={name}
      position={[x, 0.06, z]}
      rotation-y={turn}
      scale={size}
    >
      <PlacementMarker marker={marker} />
      <group ref={body}>
        <mesh position-y={1.12} onPointerDown={down} onClick={greet}>
          <boxGeometry args={[1.04, 2.24, 0.85]} />
          <meshBasicMaterial visible={false} />
        </mesh>

        {row(2, (i) => (
          <group
            name={i ? 'rightLeg' : 'leftLeg'}
            position={[i ? 0.143 : -0.143, 0.53, 0]}
          >
            {ball(0, -0.482, 0.058, 0.138, 0.048, 0.209, '#211b1b')}
            {cyl(0, -0.189, 0, 0.124, 0.53, barney ? '#35353e' : '#354963')}
            {ball(
              0,
              -0.439,
              0.053,
              0.133,
              0.1,
              0.202,
              barney ? '#28201c' : '#49332a',
            )}
          </group>
        ))}
        <group ref={torso}>
          <Outfit barney={barney} />
          <group position-y={1.573} rotation-y={barney ? 0.52 : -0.36}>
            <group ref={head}>
              <Face barney={barney} />
            </group>
          </group>
          {row(2, (i) => (
            <group
              position={[i ? 0.305 : -0.305, 1.126, 0]}
              rotation={[-0.17, 0, i ? 0.14 : -0.14]}
            >
              <group ref={i ? mitten : undefined}>
                {ball(0, -0.221, 0, 0.119, 0.327, 0.135, barney ? suit : navy)}
                {cyl(0, -0.458, 0, 0.093, 0.05, barney ? '#fff7ef' : '#adcbe5')}
                {ball(
                  i ? -0.057 : 0.057,
                  -0.512,
                  0.08,
                  0.05,
                  0.061,
                  0.046,
                  barney ? '#f4be8c' : '#d99666',
                )}
                {ball(
                  0,
                  -0.52,
                  0,
                  0.096,
                  0.109,
                  0.105,
                  barney ? '#f4be8c' : '#d99666',
                )}
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}
export function DoorwayFriends() {
  return (
    <>
      <Friend name="Barney" />
      <Friend name="Ted" />
    </>
  )
}
