import { Shape } from 'three'
import { StaticParts } from './StaticParts'
import { ball, box, cyl, row } from './parts'

// A pinched waist and two unequal bouts, with the neck along local X.
const body = new Shape()
body.moveTo(-0.33, 0)

body.bezierCurveTo(-0.33, 0.26, -0.15, 0.29, -0.02, 0.2)
body.bezierCurveTo(0.07, 0.14, 0.09, 0.2, 0.19, 0.19)
body.bezierCurveTo(0.4, 0.17, 0.4, -0.17, 0.19, -0.19)

body.bezierCurveTo(0.09, -0.2, 0.07, -0.14, -0.02, -0.2)
body.bezierCurveTo(-0.15, -0.29, -0.33, -0.26, -0.33, 0)

export function Ukulele() {
  return (
    <group name="ukulele">
      <StaticParts>
        <mesh position-z={-0.08}>
          <extrudeGeometry
            args={[
              body,
              {
                depth: 0.14,
                bevelSize: 0.012,
                bevelThickness: 0.012,
                bevelSegments: 2,
                curveSegments: 10,
              },
            ]}
          />
          <meshStandardMaterial color="#5c2020" />
        </mesh>
        {['#ffd694', '#a34121'].map((color, i) => (
          <mesh
            key={color}
            position-z={0.074 + i * 0.002}
            scale={1 - i * 0.057}
          >
            <shapeGeometry args={[body]} />
            <meshStandardMaterial color={color} />
          </mesh>
        ))}
        <group position={[0.065, 0, 0.078]} rotation-x={Math.PI / 2}>
          {cyl(0, 0, 0, 0.102, 0.004, '#ffda91')}
          {cyl(0, 0.004, 0, 0.087, 0.006, '#271615')}
        </group>
        {box(-0.17, 0, 0.09, 0.05, 0.21, 0.024, '#391b18')}
        {box(0.51, 0, 0.025, 0.66, 0.116, 0.11, '#57241a')}
        {box(0.51, 0, 0.085, 0.66, 0.115, 0.024, '#301719')}
        {box(0.924, 0, 0.02, 0.21, 0.163, 0.113, '#632620', 0.025)}
        {row(10, (i) =>
          box(0.244 + i * 0.06, 0, 0.1, 0.007, 0.112, 0.006, '#e3b472'),
        )}
        {row(4, (i) => (
          <>
            {box(0.34, (i - 1.5) * 0.024, 0.106, 1.04, 0.005, 0.005, '#fff1c5')}
            {ball(
              0.88 + 0.088 * (i % 2),
              i < 2 ? -0.099 : 0.099,
              0.028,
              0.028,
              0.037,
              0.026,
              '#ffe6bf',
            )}
          </>
        ))}
      </StaticParts>
    </group>
  )
}
