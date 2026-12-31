import { InstancedBufferAttribute } from 'three'
import batches from 'virtual:mai-tea'
import { cube, tube, sphere, white } from './batch'
import { box, ball, paint } from './parts'

const instances = (['cube', 'tube', 'sphere'] as const).map((shape) => {
  const { matrices, colors } = batches[shape]
  return {
    geometry: { cube, tube, sphere }[shape],
    instanceMatrix: new InstancedBufferAttribute(
      new Float32Array(matrices),
      16,
    ),
    instanceColor: new InstancedBufferAttribute(new Float32Array(colors), 3),
  }
})
const trim = '#bb925e',
  cream = '#ebd5ad'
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

export function MaiTea() {
  return (
    <>
      {instances.map(({ geometry, instanceMatrix, instanceColor }) => (
        <instancedMesh
          key={geometry.uuid}
          args={[geometry, white, instanceMatrix.count]}
          instanceMatrix={instanceMatrix}
          instanceColor={instanceColor}
          castShadow
          receiveShadow
        />
      ))}
      {box(0, 5.88, 3.8, 11.65, 0.048, 0.09, '!#ffe3a8')}
      {box(0, 3.92, 3.87, 11.6, 0.05, 0.14, '!#ffe4af')}
      {box(0, 1.36, 1.72, 8.85, 0.14, 1.19, trim, 0.04)}
      {[-1.8, 4].map((x) => (
        <group key={x}>
          {box(x, 0.35, 4.14, 2.1, 0.65, 0.72, cream, 0.06)}
        </group>
      ))}
      {[-3.8, 0, 3.8].map((x) => (
        <group key={x}>
          {ball(x, 3.44, 2.35, 0.23, 0.23, 0.23, '!#fff5d6')}
        </group>
      ))}
      <mesh position={[0, 5, 3.81]}>
        <planeGeometry args={[9.8, 1.78]} />
        <meshBasicMaterial map={lettering} transparent />
      </mesh>
      <mesh position={[0, 2.96, 0.36]}>
        <planeGeometry args={[5.3, 1.36]} />
        <meshBasicMaterial map={menu} />
      </mesh>
      <pointLight
        position={[0, 3.03, 3.11]}
        intensity={15}
        distance={6.8}
        color="#ffdeb2"
      />
    </>
  )
}
