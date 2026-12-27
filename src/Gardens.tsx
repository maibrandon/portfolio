import { ball, box, cyl, paint, row } from './parts'
import { gardens } from './districtPlan'

// Draw paths and soft contact shadows in park-local coordinates.
const lawn = paint(1536, 384, (c) => {
  c.scale(1536 / gardens.width, 384 / gardens.depth)
  c.translate(gardens.width / 2, gardens.depth / 2)
  c.fillStyle = '#365032'
  c.fillRect(-22, -6, 44, 12)
  c.strokeStyle = '#bf9e79'
  c.lineWidth = 1.28
  c.beginPath()
  c.moveTo(-22, 0)
  c.bezierCurveTo(-13, -1, -13, 3.8, -5, 3.8)
  c.bezierCurveTo(3, 3.8, 4, -0.1, 7, 0)
  c.moveTo(13, 0)
  c.bezierCurveTo(18, 0, 16, 3.2, 22, 3.2)
  c.moveTo(-4, 6)
  c.lineTo(-4, 1)
  c.moveTo(10, 6)
  c.lineTo(10, -6)
  c.moveTo(-17, 1)
  c.quadraticCurveTo(-13, -4, -7, -3.8)
  c.lineTo(1, -3.8)
  c.quadraticCurveTo(4, -4, 5, 0)
  c.stroke()
  c.beginPath()
  c.arc(10, 0, 3.14, 0, Math.PI * 2)
  c.stroke()
  c.fillStyle = '#947b5d'
  c.beginPath()
  c.arc(10, 0, 2.6, 0, Math.PI * 2)
  c.fill()
  for (const [x, z, r] of [
    [-4, 0, 5],
    [-17, 3, 2.9],
    [10, 0, 3],
    [16, -2, 3],
    [-11, -2, 2],
  ]) {
    const g = c.createRadialGradient(x, z, 0, x, z, r)
    g.addColorStop(0, '#151b10bb')
    g.addColorStop(1, '#151b1000')
    c.fillStyle = g
    c.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
})
const greenhouse = paint(1024, 256, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#81a8a0')
  g.addColorStop(0.35, '#e2c88b')
  g.addColorStop(0.7, '#f9ba73')
  g.addColorStop(1, '#856744')
  c.fillStyle = g
  c.fillRect(0, 0, 1024, 256)
  for (let i = 0; i < 136; i++) {
    c.fillStyle = i % 2 ? '#365345' : '#606846'
    c.beginPath()
    c.ellipse(
      (i * 137) % 1024,
      235,
      9,
      26 + (i % 5) * 13,
      Math.sin(i) * 0.83,
      0,
      Math.PI * 2,
    )
    c.fill()
  }
  c.fillStyle = '#274139'
  for (let i = 0; i < 24; i++) c.fillRect((i * 1024) / 24, 0, 5, 256)
  for (const y of [0, 61, 185, 250]) c.fillRect(0, y, 1024, 6)
})
const skylight = paint(1024, 256, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#324e4a')
  g.addColorStop(0.52, '#70978d')
  g.addColorStop(1, '#e7cd93')
  c.fillStyle = g
  c.fillRect(0, 0, 1024, 256)
  c.fillStyle = '#294540'
  for (let i = 0; i < 16; i++) c.fillRect(i * 64, 0, 6, 256)
  for (let j = 0; j < 5; j++) c.fillRect(0, j * 63, 1024, 5)
})
const metal = '#29453d'
function Conservatory() {
  return (
    <group position-x={-4}>
      {row(2, (i) => (
        <group position-x={i ? 4.1 : -4.1}>
          {box(0, 0.43, 0, 4.36, 0.77, 3.45, '#ac7a52')}
          <mesh position-y={1.8}>
            <boxGeometry args={[4.31, 2.08, 3.4]} />
            <meshBasicMaterial map={greenhouse} />
          </mesh>
          {box(0, 2.88, 0, 4.54, 0.16, 3.64, metal)}
          <mesh position-y={3} rotation-z={Math.PI / 2}>
            <cylinderGeometry
              args={[1.76, 1.76, 4.36, 12, 1, true, 0, Math.PI]}
            />
            <meshBasicMaterial map={skylight} />
          </mesh>
          <mesh position-y={3} rotation-z={Math.PI / 2}>
            <cylinderGeometry
              args={[1.74, 1.74, 4.34, 12, 1, false, 0, Math.PI]}
            />
            <meshStandardMaterial color={metal} />
          </mesh>
        </group>
      ))}
      {cyl(0, 0.47, 0, 2.9, 0.87, '#a97855')}
      <mesh position-y={2.42}>
        <cylinderGeometry args={[2.8, 2.8, 3.16, 24]} />
        <meshBasicMaterial map={greenhouse} />
      </mesh>
      {cyl(0, 4, 0, 2.97, 0.24, metal)}
      <mesh position-y={4.1}>
        <sphereGeometry args={[2.85, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial map={skylight} />
      </mesh>
      {cyl(0, 6.96, 0, 0.59, 0.28, metal)}
      {cyl(0, 7.36, 0, 0.1, 0.73, '#ba9355')}
      {ball(0, 7.77, 0, 0.19, 0.19, 0.19, '#e7bd77')}
      {box(0, 1.46, 2.8, 1.84, 2.81, 0.34, metal)}
      {row(2, (i) =>
        box(i ? 0.38 : -0.38, 1.64, 3, 0.63, 1.77, 0.07, '!#edbe72'),
      )}
      {box(0, 2.99, 2.99, 2.32, 0.18, 1.27, metal)}
      {box(0, 0.22, 3.13, 2.39, 0.28, 0.61, '#bda081')}
    </group>
  )
}

function Fountain() {
  return (
    <group position-x={10}>
      {cyl(0, 0.33, 0, 2.29, 0.53, '#b5a489')}
      {cyl(0, 0.61, 0, 2.05, 0.06, '!#447477')}
      {cyl(0, 1, 0, 0.31, 0.85, '#a5997d')}
      {cyl(0, 1.44, 0, 1.09, 0.18, '#d5bc98')}
      {cyl(0, 1.55, 0, 0.97, 0.06, '!#67a9a5')}
      {cyl(0, 1.85, 0, 0.13, 0.62, '!#aadfd4')}
      {row(8, (i) => (
        <group rotation-y={(Math.PI * i) / 4}>
          {cyl(0.99, 1.04, 0, 0.043, 0.87, '!#9fcdc5')}
        </group>
      ))}
    </group>
  )
}

export function Gardens() {
  return (
    <group position={[gardens.x, 0, gardens.z]}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.08}>
        <planeGeometry args={[gardens.width, gardens.depth]} />
        <meshStandardMaterial map={lawn} />
      </mesh>
      <Conservatory />
      <Fountain />
    </group>
  )
}
