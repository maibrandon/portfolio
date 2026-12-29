import { tap } from './tap'
import { box, cyl, ball, row, paint } from './parts'
import { bar, service } from './roomPlan'

const brass = '#e6ad59',
  bronze = '#906034',
  wood = '#47241b',
  ebony = '#211a18'

// Local +Z is the service side (+X in the room). Keep the tower behind
// the drain so Carl can fit a pint underneath each spout.
export function DraftTower() {
  return (
    <group
      position={[bar.x, service.top, tap.z - 1.5 * 0.49]}
      rotation-y={Math.PI / 2}
    >
      {box(0, 0.025, 0.38, 2.08, 0.05, 0.67, bronze, 0.02)}
      {box(0, 0.055, 0.38, 2, 0.015, 0.59, ebony)}
      {row(22, (i) =>
        box((i - 10.5) * 0.087, 0.068, 0.38, 0.028, 0.014, 0.54, '#bba483'),
      )}
      {row(2, (i) => (
        <group position={[i ? 0.86 : -0.86, 0, -0.19]}>
          {cyl(0, 0.06, 0, 0.19, 0.12, bronze)}
          {cyl(0, 0.45, 0, 0.113, 0.84, brass)}
          {cyl(0, 0.75, 0, 0.145, 0.1, bronze)}
        </group>
      ))}
      <group position={[0, 0.91, -0.19]} rotation-z={Math.PI / 2}>
        {cyl(0, 0, 0, 0.153, 2.17, brass)}
        {row(2, (i) => cyl(0, i ? 1.06 : -1.06, 0, 0.17, 0.09, bronze))}
      </group>
      {['#822e27', '#285343', '#bc7736', '#292026'].map((colour, i) => (
        <group key={colour} position-x={(i - 1.5) * 0.49}>
          <group position={[0, 0.91, 0.065]} rotation-x={Math.PI / 2}>
            {cyl(0, 0, 0, 0.075, 0.55, bronze)}
            {cyl(0, 0.18, 0, 0.107, 0.19, brass)}
            {cyl(0, -0.397, 0, 0.165, 0.055, brass)}
            {cyl(0, -0.432, 0, 0.127, 0.026, colour)}
            {cyl(0, -0.45, 0, 0.043, 0.018, '#ffe3a1')}
          </group>
          {cyl(0, 0.81, 0.33, 0.057, 0.24, brass)}
          {cyl(0, 0.684, 0.33, 0.041, 0.016, ebony)}
          {i !== 0 && <Lever colour={colour} />}
        </group>
      ))}
    </group>
  )
}

// Paint the arched glass once. The highlights suggest reflected windows
// without rendering a second camera for a mirror.
const mirror = paint(512, 384, (c) => {
  c.beginPath()
  c.moveTo(0, 384)
  c.lineTo(0, 245)
  c.bezierCurveTo(0, -66, 512, -66, 512, 245)
  c.lineTo(512, 384)
  c.closePath()
  c.clip()
  const g = c.createLinearGradient(0, 0, 512, 290)
  ;['#26362e', '#65867a', '#243f3d', '#173233', '#836346'].forEach((v, i) =>
    g.addColorStop(i / 4, v),
  )
  c.fillStyle = g
  c.fillRect(0, 0, 512, 384)
  c.fillStyle = '#ffd79444'
  for (let x = 0; x < 5; x++)
    for (let y = 0; y < 3; y++) c.fillRect(286 + x * 35, 105 + y * 56, 31, 51)
  c.fillStyle = '#feefcc17'
  c.transform(1, 0, -0.55, 1, 0, 0)
  for (const [x, w] of [
    [245, 65],
    [330, 16],
    [568, 30],
  ])
    c.fillRect(x, 0, w, 384)
  c.resetTransform()
  c.lineWidth = 18
  c.strokeStyle = '#c69251'
  c.stroke()
  c.lineWidth = 8
  c.strokeStyle = '#f2cf88'
  c.stroke()
})
export function DisplayCabinet() {
  return (
    <group position-z={0.38}>
      {box(0, 3.12, 0, 11, 5.4, 0.45, wood)}
      {box(0, 3.86, 0.27, 5.6, 3.77, 0.1, ebony)}
      {row(36, (i) =>
        box((i - 17.5) * 0.15, 3.88, 0.352, 0.055, 3.7, 0.07, '#60402a'),
      )}
      <mesh position={[0, 3.78, 0.402]}>
        <planeGeometry args={[5.08, 3.5]} />
        <meshBasicMaterial map={mirror} alphaTest={0.5} />
      </mesh>
      {row(2, (i) => (
        <group position-x={i ? 4.07 : -4.07}>
          {box(0, 3.88, 0.28, 2.4, 3.72, 0.08, '!#99ae78')}
          {row(2, (k) => (
            <group position-x={k ? 1.2 : -1.2}>
              {box(0, 3.84, 0.51, 0.18, 3.96, 0.86, wood)}
              {box(0, 3.84, 0.95, 0.042, 3.93, 0.027, brass)}
            </group>
          ))}
          {row(3, (j) => (
            <group position={[0, 2.1 + j * 1.2, 0.62]}>
              {box(0, 0, 0, 2.28, 0.1, 0.67, wood)}
              {box(0, 0.058, 0.318, 2.28, 0.02, 0.042, brass)}
              {row(5, (k) =>
                j === 1 ? (
                  <group position-x={(k - 2) * 0.42}>
                    {cyl(0, 0.085, 0, 0.128, 0.043, '#e4d4b4')}
                    {cyl(0, 0.23, 0, 0.029, 0.29, '#eee2c3')}
                    {ball(0, 0.48, 0, 0.151, 0.204, 0.151, '#a2b8a6')}
                    {cyl(0, 0.65, 0, 0.128, 0.031, '#fff0c1')}
                  </group>
                ) : (
                  <Bottle x={(k - 2) * 0.435} seed={i * 3 + k + j} />
                ),
              )}
            </group>
          ))}
        </group>
      ))}
      {box(0, 1.95, 0.62, 11.15, 0.19, 1.18, wood, 0.05)}
      {box(0, 1.9, 1.216, 11.04, 0.052, 0.04, brass)}
      <group position={[0, 2, 0.77]}>
        {row(9, (i) => (
          <Bottle x={(i - 4) * 0.51} seed={i} />
        ))}
      </group>
      {box(0, 0.98, 0.52, 10.95, 1.82, 0.88, wood)}
      {row(6, (i) => (
        <group position={[(i - 2.5) * 1.79, 0.99, 0.992]}>
          {box(0, 0, 0, 1.71, 1.54, 0.075, '#71422b')}
          {box(0, 0, 0.05, 1.48, 1.31, 0.06, '#40261d')}
          {box(i % 2 ? -0.62 : 0.62, 0.34, 0.12, 0.053, 0.39, 0.075, brass)}
        </group>
      ))}
      {box(0, 5.75, 0.44, 11.25, 0.23, 1.22, wood)}
      {box(0, 5.63, 1, 11.1, 0.05, 0.072, brass)}
    </group>
  )
}

function Bottle({ x, seed }: { x: number; seed: number }) {
  const tint = ['#265645', '#8d401d', '#283f39', '#60342a', '#be782b'][seed % 5]
  return (
    <group position={[x, 0.05, 0]} scale-y={0.77 + ((seed * 3) % 5) * 0.058}>
      {cyl(0, 0.33, 0, 0.156, 0.66, tint)}
      {ball(0, 0.65, 0, 0.156, 0.107, 0.156, tint)}
      {cyl(0, 0.834, 0, 0.066, 0.38, tint)}
      {cyl(0, 1.02, 0, 0.077, 0.085, brass)}
      {cyl(0, 0.36, 0, 0.162, 0.29, seed % 3 ? '#f7d49b' : '#922f20')}
      {box(-0.075, 0.49, 0.138, 0.019, 0.35, 0.016, '#dbbd83')}
    </group>
  )
}

function Lever({
  colour,
  active = false,
}: {
  colour: string
  active?: boolean
}) {
  return (
    <group
      name={active ? 'tap-lever' : undefined}
      position={[0, 0.92, 0.23]}
      rotation-x={0.18}
    >
      {cyl(0, 0.145, 0, 0.045, 0.29, brass)}
      {ball(0, 0.385, 0, 0.082, 0.201, 0.082, colour)}
      {cyl(0, 0.27, 0, 0.085, 0.052, brass)}
    </group>
  )
}
export function ServiceLever() {
  return (
    <group position={[bar.x, service.top, tap.z]} rotation-y={Math.PI / 2}>
      <Lever active colour="#822e27" />
    </group>
  )
}
