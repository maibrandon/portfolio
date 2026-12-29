import { ServingGlass } from './ServingGlass'
import { DoubleSide } from 'three'
import { Features, FriendLegs } from './FriendModel'
import { StaticParts } from './StaticParts'
import { ball, cyl, box, row } from './parts'
import { coat, fabric } from './tailoring'

const skin = '#edb58b',
  hair = '#452622',
  camel = '#dca858',
  brass = '#a86b30'
const trench = fabric(camel, (c, patch) => {
  patch('#62273a', -90, 0, 90, 0, 0, 160)
  patch(skin, -65, 0, 65, 0, 0, 59)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    patch('#f8d28a', 90, 0, 150, 54, 90, 69, 126, 90, 0, 170)
    for (const y of [182, 259, 322]) {
      c.fillStyle = '#573322'
      c.beginPath()
      c.arc(48, y, 10, 0, 2 * Math.PI)
      c.fill()
    }
    c.restore()
  }
  c.fillStyle = '#b87d3e'
  c.fillRect(-512, 212, 1024, 20)
  patch('#ffdf97', -35, 207, 35, 207, 35, 236, -35, 236)
})

export function Umbrella({ folded = false }: { folded?: boolean } = {}) {
  return (
    <group name="umbrella" scale={folded ? 1 : 1.54}>
      {cyl(0, 0.88, 0, 0.016, 1.94, '#33241d')}
      <mesh position={[0.068, -0.082, 0]} rotation-z={Math.PI}>
        <torusGeometry args={[0.068, 0.018, 6, 12, Math.PI]} />
        <meshStandardMaterial color={brass} />
      </mesh>
      <group
        name="canopy"
        position-y={1.78}
        scale={folded ? [0.11, 1.84, 0.11] : 1}
      >
        <group position-y={-1.78}>
          {row(10, (i) => (
            <group rotation-y={(i * Math.PI) / 5}>
              <mesh position-y={1.27} scale={[0.94, 0.51, 0.94]}>
                <sphereGeometry
                  args={[1, 4, 7, 0, Math.PI / 5, 0, Math.PI / 2]}
                />
                <meshStandardMaterial
                  side={DoubleSide}
                  color={i % 2 ? '#ffdb09' : '#ffc509'}
                  emissive="#ffb300"
                  emissiveIntensity={0.38}
                />
              </mesh>
              <mesh
                rotation-y={Math.PI}
                position-y={1.27}
                scale={[0.942, 0.512, 1]}
              >
                <torusGeometry args={[1, 0.008, 4, 12, Math.PI / 2]} />
                <meshStandardMaterial color="#cb8500" />
              </mesh>
              {ball(-0.94, 1.26, 0, 0.016, 0.024, 0.016, brass)}
            </group>
          ))}
        </group>
      </group>
      {ball(0, 1.801, 0, 0.046, 0.086, 0.046, brass)}
    </group>
  )
}
export function Tracy() {
  return (
    <>
      <Umbrella />
      <group name="tracy-pint">
        <ServingGlass />
      </group>
      <TracyModel />
    </>
  )
}
export function TracyModel({ seated = false }: { seated?: boolean }) {
  return (
    <group name="tracy" scale={seated ? 1 : 1.54}>
      <group name="tracy-shins" position-z={seated ? 0.56 : 0}>
        <FriendLegs barney={false} pants="#362434" />
      </group>
      <group name="tracy-lap" visible={seated}>
        {row(2, (i) => (
          <group position-x={i ? 0.143 : -0.143} rotation-x={Math.PI / 2}>
            {cyl(0, 0.28, -0.5, 0.13, 0.56, '#362434')}
          </group>
        ))}
      </group>
      <StaticParts>
        <mesh geometry={coat} castShadow>
          <meshStandardMaterial map={trench} />
        </mesh>
        <mesh position-y={0.49} scale-z={0.78}>
          <cylinderGeometry args={[0.325, 0.398, 0.29, 24]} />
          <meshStandardMaterial color={camel} />
        </mesh>
      </StaticParts>
      {row(2, (i) => (
        <group
          name={i ? 'tracy-fret' : 'tracy-strum'}
          position={[i ? 0.31 : -0.31, 1.115, 0]}
          rotation={i ? [-1.34, -0.2, 0, 'YXZ'] : [-0.34, 0, -0.14]}
        >
          {ball(0, -0.126, 0, 0.114, 0.226, 0.119, camel)}
          <group name="elbow" position-y={-0.25}>
            {ball(0, -0.081, 0, 0.106, 0.18, 0.111, camel)}
            {cyl(0, -0.14, 0, 0.106, 0.057, brass)}
            {ball(0, -0.241, 0, 0.096, 0.099, 0.1, skin)}
          </group>
        </group>
      ))}
      <StaticParts>
        <group position={[-0.35, 0.65, -0.119]} rotation-z={-0.12}>
          {box(0, 0, 0, 0.176, 0.39, 0.44, '#673525', 0.063)}
          {box(-0.09, 0.02, 0, 0.028, 0.069, 0.088, '#e5ad52')}
          {box(0, 0.334, 0, 0.061, 0.47, 0.08, '#673525')}
        </group>
      </StaticParts>
      <group name="tracy-head" position-y={1.57}>
        {seated && (
          <group
            name="singing-mouth"
            position={[0, -0.16, 0.344]}
            rotation-x={0.42}
          >
            {ball(0, 0, 0, 0.059, 0.046, 0.014, '#642626')}
            {ball(0, -0.018, 0.009, 0.036, 0.014, 0.007, '#d17767')}
          </group>
        )}
        <StaticParts>
          <Features skin={skin} hair={hair} singing={seated} />
          {ball(0, 0.061, -0.152, 0.442, 0.419, 0.337, hair)}
          {row(2, (i) => (
            <group
              rotation-z={i ? -0.62 : 0.62}
              position={[i ? 0.204 : -0.204, 0.318, 0.157]}
            >
              {ball(0, 0, 0, 0.273, 0.118, 0.178, i ? hair : '#61372a')}
            </group>
          ))}
          {row(8, (i) => {
            const a = (i - 3.5) * 0.435
            return (
              <group
                position={[
                  Math.sin(a) * 0.388,
                  -0.115,
                  -Math.cos(a) * 0.352 + 0.058,
                ]}
                rotation-y={-a}
              >
                {row(4, (j) => (
                  <group
                    position={[
                      0.031 * Math.sin(j * 3 + i),
                      0.241 - j * 0.165,
                      0,
                    ]}
                    rotation-z={0.32 * Math.sin(j * 3 + i)}
                  >
                    {ball(
                      0,
                      0,
                      0,
                      0.122,
                      0.214,
                      0.117,
                      (i + j) % 3 ? hair : '#583126',
                    )}
                  </group>
                ))}
              </group>
            )
          })}
        </StaticParts>
      </group>
    </group>
  )
}
