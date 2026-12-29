import { Umbrella } from './Tracy'
import { ball, box, brick, cyl, glow, row } from './parts'

const iron = '#222629',
  brass = '#b8894d',
  stone = '#8c7661'
const landing = 3.74,
  start = 4,
  end = 0.95,
  count = 12
const run = start - end
const tread = 0.072
const pitch = Math.atan2(landing, run)
const seatStep = 7
export const stairSeat: [number, number, number] = [
  4.5,
  (seatStep * landing) / count - 0.35,
  start - ((seatStep - 0.84) * run) / count,
]

function StairUmbrella() {
  const step = seatStep - 2
  const rise = landing / count
  const nose = start - (step * run) / count + 0.05
  const lean = 0.39
  const scale = 0.94
  // Height of the tilted brass ferrule's centre above its contact point.
  const tipHeight =
    scale * Math.hypot(0.086 * Math.cos(lean), 0.046 * Math.sin(lean))
  // The folded fabric meets the next tread's front edge between its
  // third and fourth mesh rings. Offset measured from the ferrule centre.
  const setback = 0.137 + ((rise - 0.25) * (0.204 - 0.137)) / (0.373 - 0.25)
  return (
    <group
      position={[-0.74, step * rise + tipHeight, nose + setback]}
      rotation-x={Math.PI - lean}
      scale={scale}
    >
      <group position-y={-1.801}>
        <Umbrella folded />
      </group>
    </group>
  )
}

function Entry() {
  return (
    <group position={[0, landing, 0]}>
      {box(0, 1.07, 0.05, 1.74, 2.18, 0.1, iron)}
      {box(0, 1.06, 0.12, 1.4, 2.1, 0.07, '#533123')}
      {box(0, 1.39, 0.17, 1.1, 1.09, 0.04, brass)}
      {box(0, 1.39, 0.2, 1.02, 1.01, 0.04, '!#ffce83')}
      {row(2, (i) =>
        box((i - 0.5) * 0.35, 1.39, 0.225, 0.045, 1.02, 0.04, iron),
      )}
      {box(0, 1.4, 0.23, 1.06, 0.05, 0.04, iron)}
      {row(2, (i) =>
        box((i - 0.5) * 0.56, 0.39, 0.18, 0.48, 0.53, 0.08, '#714934'),
      )}
      {box(0, 0.74, 0.19, 0.42, 0.085, 0.04, brass)}
      {ball(-0.59, 0.88, 0.24, 0.078, 0.078, 0.078, brass)}
      <group position={[0, 2.16, 0.1]}>
        <mesh>
          <circleGeometry args={[0.77, 32, 0, Math.PI]} />
          <meshBasicMaterial color="#ffdb92" />
        </mesh>
        <mesh>
          <torusGeometry args={[0.83, 0.115, 8, 32, Math.PI]} />
          <meshStandardMaterial color={stone} />
        </mesh>
        {row(5, (i) => (
          <group rotation-z={((i - 2) * Math.PI) / 6}>
            {box(0, 0.36, 0.04, 0.04, 0.74, 0.05, iron)}
          </group>
        ))}
        {box(0, 0, 0.07, 1.8, 0.1, 0.12, iron)}
        {box(0, 0.83, 0.09, 0.24, 0.33, 0.22, '#bb9c74')}
      </group>
      {row(2, (i) => (
        <group position-x={i ? 0.84 : -0.84}>
          {box(0, 1.05, 0.11, 0.19, 2.13, 0.23, stone)}
          {box(0, 2.1, 0.12, 0.32, 0.13, 0.32, '#c0a57f')}
          {box(0, 0.18, 0.14, 0.31, 0.36, 0.31, iron)}
        </group>
      ))}
    </group>
  )
}

function Rail({ side }: { side: number }) {
  return (
    <group position-x={side * 1.13}>
      {row(count, (i) => {
        const y = ((i + 1) * landing) / count
        const z = start - ((i + 0.5) * run) / count
        return (
          <group position={[0, y, z]}>
            {cyl(0, 0.51, 0, 0.035, 1.04, iron)}
            {box(0, 0.68, 0, 0.083, 0.09, 0.083, brass)}
          </group>
        )
      })}
      <group
        position={[0, landing / 2 + (0.5 * landing) / count, (start + end) / 2]}
        rotation-x={pitch}
      >
        {box(0, 0, 0, 0.24, 0.22, Math.hypot(run, landing), stone)}
      </group>
      <group
        position={[
          0,
          landing / 2 + (0.5 * landing) / count + 1,
          (start + end) / 2,
        ]}
        rotation-x={pitch}
      >
        {box(0, 0, 0, 0.105, 0.11, Math.hypot(run, landing), iron)}
      </group>
      {row(2, (i) => (
        <group position={[0, i ? landing : 0, i ? end : start - 0.08]}>
          {box(0, 0.59, 0, 0.24, 1.18, 0.24, iron)}
          {box(0, 0.16, 0, 0.34, 0.32, 0.34, stone)}
          {box(0, 1.16, 0, 0.33, 0.11, 0.33, iron)}
          {ball(0, 1.31, 0, 0.115, 0.13, 0.115, brass)}
        </group>
      ))}
      {box(0, landing + 1.06, end / 2, 0.11, 0.11, end, iron)}
      {row(3, (i) =>
        cyl(0, landing + 0.53, ((i + 1) * end) / 4, 0.035, 1.06, iron),
      )}
    </group>
  )
}

// The right bay backs onto a shallow rear volume. Keep the front edge
// level with the projecting left bay and leave the pavement beyond it free.
export function Upstairs({ roof }: { roof: string }) {
  return (
    <group position-x={4.5}>
      {box(0, 3.55, -1.5, 2.98, 7.1, 2.98, iron)}
      <mesh position={[0, 3.55, 0]} receiveShadow>
        <planeGeometry args={[3, 7.1]} />
        <meshStandardMaterial map={brick} />
      </mesh>
      <mesh position={[1.5, 3.55, -1.5]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[3, 7.1]} />
        <meshStandardMaterial map={brick} />
      </mesh>
      {box(0.18, 7.15, -1.5, 3, 0.28, 3.38, '#403832')}
      {box(0.29, 7.31, -1.5, 3, 0.12, 3.63, roof)}
      <Entry />
      <StairUmbrella />
      {box(
        0,
        (landing - 0.1) / 2,
        end / 2,
        2.97,
        landing - 0.1,
        end,
        '#54453e',
      )}
      {box(0, landing - 0.05, end / 2, 2.99, 0.1, end, stone)}
      {row(count, (i) => {
        const h = (landing * (i + 1)) / count
        // End the riser below the tread so the depth buffer never has to
        // choose between two coplanar top faces as the camera moves.
        const riser = h - tread
        const z = start - (run * (i + 0.5)) / count
        return (
          <group position-z={z}>
            {box(0, riser / 2, 0, 2.62, riser, run / count, '#56463e')}
            {box(
              0,
              h - tread / 2,
              0.025,
              2.66,
              tread,
              run / count + 0.05,
              stone,
            )}
          </group>
        )
      })}
      <Rail side={-1} />
      <Rail side={1} />
      {row(2, (i) => (
        <group position={[i ? 1.22 : -1.22, landing + 1.75, 0.23]}>
          {cyl(0, 0, 0, 0.1, 0.32, '!#ffdf99')}
          {row(2, (j) => cyl(0, j ? 0.19 : -0.19, 0, 0.14, 0.07, iron))}
          {glow(0, 0, 0.14, 1.6)}
        </group>
      ))}
    </group>
  )
}
