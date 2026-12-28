import { PlaneGeometry } from 'three'
import { Features, FriendLegs } from './FriendModel'
import { coat, fabric } from './tailoring'
import { StaticParts } from './StaticParts'
import { ball, box, cyl, row } from './parts'
import { service } from './roomPlan'
import { ServingGlass } from './ServingGlass'

const hair = '#281915',
  skin = '#ce8962',
  tee = '#212026'
const shirt = fabric(tee, (_, patch) => {
  patch('#39343a', -106, 0, 106, 0, 0, 106)
  patch(skin, -88, 0, 88, 0, 0, 86)
})

// Wrap the lower face, dipping below the smile and rising into the sideburns.
const beard = new PlaneGeometry(1, 1, 48, 14)
const vertices = beard.attributes.position
for (let i = 0; i < vertices.count; i++) {
  const a = 2 * Math.PI * beard.attributes.uv.getX(i)
  const cheek = Math.min(1, Math.abs(Math.sin(a)))
  const edge = -0.218 + 0.15 * cheek + 0.09 * cheek ** 14
  const latitude = Math.asin(edge / 0.395)
  const t = beard.attributes.uv.getY(i)
  const phi = (latitude + Math.PI / 2) * t - Math.PI / 2
  const radius = Math.cos(phi) * (1 + 0.09 * Math.sin(Math.PI * t))
  vertices.setXYZ(
    i,
    0.394 * radius * Math.sin(a),
    0.424 * Math.sin(phi),
    0.387 * radius * Math.cos(a),
  )
}
beard.computeVertexNormals()

export function Carl() {
  return (
    <>
      <group
        position={[service.x + 3.05, 0, service.z - 0.48]}
        rotation-y={-1.42}
        scale={1.8}
      >
        <StaticParts>
          <FriendLegs barney />
          <mesh geometry={coat} castShadow receiveShadow>
            <meshStandardMaterial map={shirt} />
          </mesh>
        </StaticParts>
        <group name="carl-head" position-y={1.57}>
          <StaticParts>
            <Features skin={skin} hair={hair} />
            {ball(0, 0.131, -0.079, 0.392, 0.311, 0.362, hair)}
            {ball(0, 0.272, 0.061, 0.312, 0.165, 0.237, hair)}
            {row(2, (i) => (
              <group position-x={i ? 0.353 : -0.353}>
                {ball(0, 0.068, 0.024, 0.038, 0.155, 0.09, hair)}
              </group>
            ))}
            <mesh geometry={beard} castShadow receiveShadow dispose={null}>
              <meshStandardMaterial color="#42271e" roughness={0.93} />
            </mesh>
          </StaticParts>
        </group>
        <group name="polish" visible={false}>
          <group name="clean-glass" scale={1 / 1.8}>
            <ServingGlass empty />
          </group>
          <group name="towel">
            {box(0, 0, 0, 0.21, 0.32, 0.07, '#fff3da', 0.028)}
            {box(0, -0.105, 0.036, 0.2, 0.015, 0.006, '#ba4044')}
            {box(0, -0.08, 0.036, 0.2, 0.008, 0.006, '#ba4044')}
            {box(0.087, -0.05, -0.062, 0.062, 0.39, 0.11, '#ecdbbd', 0.03)}
          </group>
        </group>
        {row(2, (i) => (
          <group
            name={i ? 'carl-serve' : 'carl-rest'}
            position={[i ? 0.32 : -0.32, 1.11, 0]}
            rotation={[-0.48, 0, i ? 0.2 : -0.2]}
          >
            {ball(0, -0.12, 0, 0.132, 0.208, 0.14, tee)}
            {cyl(0, -0.239, 0, 0.128, 0.08, tee)}
            {ball(0, -0.381, 0, 0.1, 0.203, 0.1, skin)}
            {ball(0, -0.544, 0, 0.108, 0.11, 0.1, skin)}
          </group>
        ))}
      </group>
      <group name="bottle" visible={false}>
        {cyl(0, 0.11, 0, 0.059, 0.22, '#385233')}
        {cyl(0, 0.025, 0, 0.065, 0.05, '#f1bd62')}
        {cyl(0, 0.43, 0, 0.125, 0.46, '#345338')}
        {cyl(0, 0.44, 0, 0.128, 0.19, '#ffdd94')}
      </group>
      <group name="stream" visible={false}>
        {cyl(0, -0.5, 0, 0.025, 1, '!#ffc352')}
      </group>
      <group
        visible={false}
        name="order"
        position={[service.x + 1.45, service.top, service.z]}
      >
        <ServingGlass />
      </group>
    </>
  )
}
