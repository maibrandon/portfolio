import { box, ball, cyl, glow, row, sign, glass, brick } from './parts'
const green = '#12463f',
  dark = '#11212a',
  gold = '#cd853b',
  snow = '#e1eaff'
function Window({
  x,
  y,
  w,
  h,
}: {
  x: number
  y: number
  w: number
  h: number
}) {
  return (
    <group position={[x, y, 0.04]}>
      {box(0, 0, 0, w + 0.16, h + 0.18, 0.15, dark)}
      <mesh position-z={0.09}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={glass} toneMapped={false} />
      </mesh>
      {row(w > 2 ? 3 : 1, (i) =>
        box(w > 2 ? ((i - 1) * w) / 4 : 0, 0, 0.12, 0.054, h, 0.08, dark),
      )}
      {box(0, h * 0.19, 0.12, w, 0.065, 0.08, dark)}
      {row(2, (i) =>
        box(0, (i - 0.5) * (h + 0.18), 0.06, w + 0.34, 0.12, 0.32, '#9a7760'),
      )}
      {box(0, -h / 2 - 0.01, 0.1, w + 0.38, 0.07, 0.34, snow, 0.03)}
      {glow(0, 0, 0.42, w * 1.4)}
    </group>
  )
}
function Wall({ w, front = false }: { w: number; front?: boolean }) {
  return (
    <>
      <mesh position={[0, 3, 0]} receiveShadow>
        <planeGeometry args={[w, 6]} />
        <meshStandardMaterial map={brick} />
      </mesh>
      {box(0, 1.43, 0, w, 2.86, 0.14, green)}
      {row(front ? 4 : 3, (i) => (
        <Window
          x={w * ((i + 0.5) / (front ? 4 : 3) - 0.5)}
          y={4.67}
          w={1.14}
          h={1.55}
        />
      ))}
      {row(2, (i) => (
        <Window x={(i - 0.5) * w * 0.59} y={1.65} w={w * 0.32} h={1.63} />
      ))}
      {row(2, (i) =>
        box((i - 0.5) * (w - 0.21), 1.46, 0.13, 0.23, 2.92, 0.29, green),
      )}
      {row(3, (i) =>
        box(0, [0.16, 2.8, 3.55][i], 0.12, w + 0.22, 0.16, 0.37, dark),
      )}
      {box(0, 3.65, 0.12, w + 0.32, 0.09, 0.47, snow, 0.04)}
      {box(0, 3.13, 0.08, w, 0.77, 0.25, green)}
      {front && (
        <mesh position={[0, 3.15, 0.22]}>
          <planeGeometry args={[7, 0.81]} />
          <meshBasicMaterial map={sign} toneMapped={false} />
        </mesh>
      )}
      {row(17, (i) =>
        box(((i - 8) * w) / 17, 5.86, 0.08, 0.18, 0.28, 0.22, '#703837'),
      )}
    </>
  )
}
function Lamp({ x }: { x: number }) {
  return (
    <group position={[x, 0, 4.8]}>
      {cyl(0, 1.55, 0, 0.065, 3.1, dark)}
      {cyl(0, 0.35, 0, 0.15, 0.7, dark)}
      {row(3, (i) => cyl(0, [0.1, 0.65, 2.88][i], 0.0, 0.2, 0.08, gold))}
      {box(0, 3.25, 0, 0.41, 0.66, 0.41, '!#fff5ae', 0.06)}
      {row(4, (i) =>
        box(
          i % 2 ? 0.21 : -0.21,
          3.25,
          i < 2 ? 0.21 : -0.21,
          0.04,
          0.7,
          0.04,
          dark,
        ),
      )}
      <mesh position-y={3.75}>
        <coneGeometry args={[0.48, 0.37, 4]} />
        <meshStandardMaterial color={dark} />
      </mesh>
      {ball(0, 3.97, 0, 0.08, 0.1, 0.08, gold)}
      {glow(0.11, 3.36, 0.26, 3)}
      <pointLight
        position-y={3.15}
        color="#ff983c"
        intensity={12}
        distance={6}
      />
    </group>
  )
}
function Tree({ x, z, s }: { x: number; z: number; s: number }) {
  return (
    <group position={[x, 0, z]} scale={s}>
      {cyl(0, 0.37, 0, 0.47, 0.74, '#742f21')}
      {row(4, (i) => (
        <group position-y={1.27 + i * 0.59}>
          {row(2, (j) => (
            <mesh position-y={j * 0.2}>
              <coneGeometry args={[1 - i * 0.15 - j * 0.09, 1.55, 12]} />
              <meshStandardMaterial color={j ? snow : green} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}
export function Exterior({ enter }: { enter: () => void }) {
  return (
    <>
      {box(0, -0.37, 0.65, 12, 0.68, 9.8, '#262134', 0.19)}
      {box(0, -0.13, 0.65, 12, 0.26, 9.8, '#918699', 0.1)}
      {row(10, (i) =>
        box((i - 4.5) * 1.19, 0, 4.23, 1.17, 0.07, 2.5, '#a29aab'),
      )}
      {box(0, 3, 0, 8.97, 6, 5.97, dark)}
      <group position-z={3}>
        <Wall w={9} front />
      </group>
      <group position-x={4.5} rotation-y={Math.PI / 2}>
        <Wall w={6} />
      </group>
      {box(0, 6.09, 0, 9.54, 0.31, 6.48, '#362337', 0.07)}
      {box(0, 6.3, 0, 9.64, 0.22, 6.6, snow, 0.1)}
      {box(-3, 6.76, -1.4, 1.1, 1.27, 0.93, '#853932')}
      {box(-3, 7.4, -1.4, 1.3, 0.18, 1.16, snow, 0.07)}
      <group
        position-z={3.2}
        onClick={(e) => {
          e.stopPropagation()
          enter()
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        {box(0, 1.41, 0, 1.85, 2.82, 0.19, dark)}
        {box(0, 1.4, 0.12, 1.5, 2.64, 0.13, '#853518')}
        <group position-z={0.12}>
          <Window x={0} y={1.88} w={1.09} h={1.19} />
        </group>
        {box(-0.56, 1.1, 0.3, 0.07, 0.5, 0.09, gold)}
        {box(0, 0.1, 0.51, 2.15, 0.2, 1.13, '#806564', 0.06)}
        {row(2, (i) => (
          <group position={[(i - 0.5) * 2.08, 2.06, 0.26]}>
            {box(0, 0, 0, 0.2, 0.43, 0.19, '!#fff49b')}
            {glow(0, 0, 0.13, 1.5)}
          </group>
        ))}
        <pointLight
          position={[0, 2, 1]}
          intensity={9}
          color="#ff922e"
          distance={5}
        />
      </group>
      {row(31, (i) => {
        const x = (i - 15) * 0.29,
          y = 3.83 - 0.14 * Math.abs(Math.sin((i * Math.PI) / 10))
        return (
          <group position={[x, y, 3.44]} scale={0.85}>
            {ball(0, 0, 0, 0.05, 0.05, 0.05, '!#fff18c')}
          </group>
        )
      })}
      <Tree x={-5} z={2.5} s={1.16} />
      <Tree x={5} z={-2.8} s={1.27} />
      <Tree x={4.24} z={3.94} s={0.65} />
      <Lamp x={-5.28} />
      <Lamp x={5.31} />
    </>
  )
}
