import { box, ball, cyl, paint, row } from './parts'

const trim = '#bb925e',
  cream = '#ebd5ad',
  rose = '#de94a4'
const lettering = paint(1024, 192, (c) => {
  c.shadowBlur = 9
  c.shadowOffsetY = 5
  c.shadowColor = '#482c19'
  c.fillStyle = '#fff9e6'
  c.textAlign = 'center'
  c.font = 'bold 127px Georgia, serif'
  c.fillText('Mai Tea', 528, 137)
  // A pair of curved tea leaves and a blush bud.
  c.translate(185, 89)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.beginPath()
    c.moveTo(5, 45)
    c.bezierCurveTo(7, 3, 29, -13, 74, -18)
    c.bezierCurveTo(63, 22, 45, 44, 5, 45)
    c.fill()
    c.restore()
  }
  c.fillStyle = '#ffd2d6'
  c.beginPath()
  c.ellipse(0, -28, 14, 28, 0, 0, Math.PI * 2)
  c.fill()
})
const menu = paint(512, 128, (c) => {
  c.fillStyle = '#ffedcf'
  c.fillRect(0, 0, 512, 128)
  c.fillStyle = '#61432d'
  c.font = '26px Georgia'
  c.textAlign = 'center'
  c.fillText('Eastern Jasmine Tea', 256, 38)
  for (let i = 0; i < 6; i++) {
    c.fillStyle = ['#c78b75', '#c6b888', '#d7aa89'][i % 3]
    c.fillRect(i * 81 + 39, 61, 32, 40)
    c.fillStyle = '#826045'
    c.fillRect(i * 81 + 36, 58, 38, 5)
  }
})
function Planter() {
  return (
    <>
      {box(0, 0.35, 0, 2.1, 0.65, 0.72, cream, 0.06)}
      {row(9, (i) => (
        <group
          position={[(i - 4) * 0.208, 0.72, Math.sin(i) * 0.11]}
          rotation-z={Math.sin(i * 4) * 0.7}
        >
          {ball(0, 0, 0, 0.21, 0.3, 0.22, i % 2 ? '#416548' : '#5f834a')}
          {ball(0, 0.24, 0, 0.115, 0.115, 0.115, i % 3 ? rose : '#fff5de')}
        </group>
      ))}
    </>
  )
}

export function MaiTea() {
  return (
    <>
      {/* The deep display window looks into an open counter and tea shelves. */}
      {box(0, 2.98, -1.59, 11.8, 5.96, 3.8, cream)}
      {box(0, 0.05, 1.92, 11.8, 0.14, 3.45, cream)}
      {box(0, 5.96, 0, 12.1, 0.24, 7.4, trim)}
      {box(0, 6.12, 0, 11.7, 0.13, 7, '#57493d')}
      {box(0, 4.94, 2, 11.8, 2.09, 3.35, cream)}
      {row(2, (i) => (
        <group position-x={i ? 5.58 : -5.58}>
          {box(0, 2, 2, 0.64, 4, 3.45, cream)}
          {row(5, (j) => box((j - 2) * 0.115, 2, 3.76, 0.05, 4, 0.13, trim))}
          {row(6, (j) =>
            box(i ? 0.34 : -0.34, 3, j - 3, 0.06, 5.8, 0.043, trim),
          )}
        </group>
      ))}
      {row(9, (i) => box((i - 4) * 1.29, 5, 3.7, 1.265, 1.77, 0.15, '#c4a471'))}
      {box(0, 5.88, 3.8, 11.65, 0.048, 0.09, '!#ffe3a8')}
      <mesh position={[0, 5, 3.81]}>
        <planeGeometry args={[9.8, 1.78]} />
        <meshBasicMaterial map={lettering} transparent />
      </mesh>
      {box(0, 4.02, 3.82, 11.88, 0.18, 0.38, trim)}
      {box(0, 3.92, 3.87, 11.6, 0.05, 0.14, '!#ffe4af')}
      <mesh position={[0, 2.96, 0.36]}>
        <planeGeometry args={[5.3, 1.36]} />
        <meshBasicMaterial map={menu} />
      </mesh>
      {box(0, 0.68, 1.72, 8.6, 1.25, 1.05, '#fff1d8')}
      {box(0, 1.36, 1.72, 8.85, 0.14, 1.19, trim, 0.04)}
      {row(7, (i) => box(i * 1.18 - 3.54, 0.76, 2.26, 0.032, 1, 0.04, trim))}
      {row(2, (i) => (
        <group position-x={i ? 4 : -4}>
          {row(2, (j) => (
            <group position={[0, 1.92 + j * 0.76, 0.63]}>
              {box(0, 0, 0, 2.14, 0.075, 0.56, trim)}
              {row(5, (k) =>
                cyl((k - 2) * 0.39, 0.25, 0, 0.15, 0.41, k % 2 ? rose : cream),
              )}
            </group>
          ))}
        </group>
      ))}
      {row(4, (i) => (
        <group position={[i * 0.45 - 1, 1.65, 1.95]}>
          {cyl(0, 0, 0, 0.15, 0.43, i % 2 ? rose : cream)}
          {cyl(0, 0.23, 0, 0.175, 0.055, '#fff9e6')}
          {cyl(0.04, 0.35, 0, 0.018, 0.21, trim)}
        </group>
      ))}
      {row(3, (i) => (
        <group position={[(i - 1) * 3.8, 3.53, 2.35]}>
          {cyl(0, 0.2, 0, 0.023, 0.42, trim)}
          {ball(0, -0.09, 0, 0.23, 0.23, 0.23, '!#fff5d6')}
        </group>
      ))}
      {row(5, (i) =>
        box(
          [-5.18, -2.96, -0.34, 2.45, 5.18][i],
          2,
          3.53,
          0.09,
          3.88,
          0.13,
          trim,
        ),
      )}
      {box(1.11, 0.4, 3.53, 8.12, 0.65, 0.2, rose)}
      {box(-3.3, 1.65, 3.63, 0.075, 1.24, 0.12, trim)}
      {row(2, (i) => (
        <group position={[i ? 4 : -1.8, 0, 4.14]}>
          <Planter />
        </group>
      ))}
      <pointLight
        position={[0, 3.03, 3.11]}
        intensity={15}
        distance={6.8}
        color="#ffdeb2"
      />
    </>
  )
}
