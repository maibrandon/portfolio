import { StaticParts } from './StaticParts'
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { box, cyl, glow, paint, row } from './parts'
import { services, tracks, vehicleX, wireHeight } from './transit'

const charcoal = '#1d2025',
  red = '#c12430',
  ivory = '#f6f0df'

const display = paint(512, 96, (c) => {
  c.fillStyle = '#111518'
  c.fillRect(0, 0, 512, 96)
  c.font = 'bold 64px monospace'
  c.fillStyle = '#ffb64b'
  c.textAlign = 'center'
  c.fillText('505 DUNDAS', 256, 70, 476)
})
const windows = paint(512, 160, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 160)
  g.addColorStop(0, '#ffdea0')
  g.addColorStop(0.26, '#bb9670')
  g.addColorStop(1, '#504846')
  c.fillStyle = g
  c.fillRect(0, 0, 512, 160)
  for (let i = 0; i < 4; i++) {
    const x = i * 128
    c.fillStyle = '#673a36'
    c.fillRect(x + 17, 101, 61, 59)
    c.fillStyle = '#433c37'
    c.beginPath()
    c.arc(x + 64, 76, 18, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#39393b'
    c.beginPath()
    c.ellipse(x + 64, 146, 36, 55, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#f3c26d'
    c.fillRect(x + 102, 0, 4, 160)
    c.fillStyle = '#1d2025'
    c.fillRect(x, 0, 9, 160)
  }
  c.fillStyle = '#ffffff24'
  for (const x of [39, 58, 306]) {
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x + 16, 0)
    c.lineTo(x - 40, 160)
    c.lineTo(x - 56, 160)
    c.fill()
  }
})
function Wheels({ spacing, width }: { spacing: number; width: number }) {
  return (
    <>
      {row(4, (i) => (
        <group
          position={[
            (i < 2 ? -1 : 1) * spacing,
            0.32,
            (i % 2 ? 1 : -1) * width,
          ]}
          rotation-x={Math.PI / 2}
        >
          {cyl(0, 0, 0, 0.32, 0.19, '#171718')}
          {cyl(0, 0, 0, 0.18, 0.21, '#8d8d88')}
        </group>
      ))}
    </>
  )
}
function Lights({ width, height }: { width: number; height: number }) {
  return (
    <>
      {row(4, (i) => {
        const front = i < 2
        const x = front ? width : -width
        const z = (i % 2 ? 1 : -1) * height
        return (
          <group position={[x, 0.72, z]}>
            {box(0, 0, 0, 0.06, 0.16, 0.32, front ? '!#fff3c0' : '!#ff4735')}
            {front && glow(0.06, 0, 0, 0.64)}
          </group>
        )
      })}
    </>
  )
}
function Tram() {
  return (
    <>
      {row(3, (i) => (
        <group position-x={(i - 1) * 5.24}>
          {box(0, 1.74, 0, 4.98, 2.85, 2.42, ivory, 0.19)}
          {box(0, 0.76, 0, 5.01, 0.94, 2.46, red, 0.11)}
          {box(0, 2.03, 0, 5.02, 1.58, 2.47, charcoal, 0.13)}
          {box(0, 3.1, 0, 4.99, 0.36, 2.41, red, 0.12)}
          {box(0, 3.36, 0, 3.15, 0.23, 1.87, '#595658', 0.06)}
          <Wheels spacing={1.52} width={1.05} />
          {row(2, (j) => (
            <group rotation-y={j * Math.PI}>
              <mesh position={[0.62, 2.07, 1.245]}>
                <planeGeometry args={[3.3, 1.22]} />
                <meshBasicMaterial map={windows} />
              </mesh>
              {box(-1.68, 1.53, 1.24, 1.22, 2.5, 0.04, charcoal)}
              {row(2, (k) =>
                box(-1.95 + k * 0.55, 1.6, 1.27, 0.46, 1.99, 0.03, '!#937457'),
              )}
              {i === 2 && (
                <mesh position={[0.66, 2.38, 1.26]}>
                  <planeGeometry args={[2.45, 0.5]} />
                  <meshBasicMaterial map={display} />
                </mesh>
              )}
            </group>
          ))}
        </group>
      ))}
      {row(2, (i) => (
        <group position-x={i ? 2.62 : -2.62}>
          {box(0, 1.8, 0, 0.41, 2.7, 2.28, charcoal)}
          {row(3, (j) =>
            box((j - 1) * 0.1, 1.81, 0, 0.045, 2.8, 2.36, '#595456'),
          )}
        </group>
      ))}
      {row(2, (i) => (
        <group rotation-y={((i ? 1 : -1) * Math.PI) / 2}>
          <mesh position={[0, 2.48, 7.77]}>
            <planeGeometry args={[2.09, 0.42]} />
            <meshBasicMaterial map={display} />
          </mesh>
          {box(0, 1.78, 7.76, 1.98, 0.78, 0.02, '#455363')}
        </group>
      ))}
      <Lights width={7.75} height={0.82} />
      {/* Hinged collector under the contact wire. */}
      {row(2, (i) => (
        <group
          position={[0.45, 3.89 + i * 0.9, 0]}
          rotation-z={(i ? 1 : -1) * 0.78}
        >
          {box(0, 0, 0, 1.32, 0.09, 0.1, charcoal)}
        </group>
      ))}
      {box(0, wireHeight - 0.025, 0, 0.16, 0.09, 1.33, charcoal)}
    </>
  )
}
function Car({ color }: { color: string }) {
  return (
    <>
      {box(0, 0.69, 0, 4.5, 0.83, 1.93, color, 0.23)}
      {box(-0.18, 1.2, 0, 2.87, 0.96, 1.71, '#31404a', 0.33)}
      {box(-0.18, 1.67, 0, 2.1, 0.16, 1.47, color, 0.08)}
      {box(-0.28, 1.29, 0, 0.12, 0.67, 1.73, color)}
      {box(2.244, 0.54, 0, 0.04, 0.2, 0.81, charcoal)}
      <Wheels spacing={1.38} width={0.93} />
      <Lights width={2.24} height={0.61} />
    </>
  )
}

// Demand rendering sleeps between passes. Time drives position even when
// frames are skipped, and the frustum follows the camera during a drag.
export function Traffic() {
  const fleet = useRef<T.Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  const motion = useRef({ start: 0, reduced: false })
  const frustum = useRef(new T.Frustum())
  const matrix = useRef(new T.Matrix4())
  const bounds = useRef(new T.Sphere())
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    const reset = () => {
      motion.current = { start: performance.now(), reduced: preference.matches }
      invalidate()
    }
    reset()
    preference.addEventListener('change', reset)
    const wake = setInterval(() => {
      if (!document.hidden && !motion.current.reduced) invalidate()
    }, 400)
    return () => {
      clearInterval(wake)
      preference.removeEventListener('change', reset)
    }
  }, [invalidate])
  useFrame(({ camera }) => {
    if (!fleet.current) return
    const { start, reduced } = motion.current
    const time = (performance.now() - start) / 1000
    camera.updateMatrixWorld()
    frustum.current.setFromProjectionMatrix(
      matrix.current.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
    )
    services.forEach((service, i) => {
      const model = fleet.current!.children[i]
      model.position.x = reduced
        ? [19, -12, -16, 17][i]
        : vehicleX(service, time)
      model.userData.velocity = reduced
        ? 0
        : service.speed * (service.lane === 'west' ? -1 : 1)
      const sphere = bounds.current
      sphere.center.copy(model.position)
      sphere.radius = service.kind === 'tram' ? 12 : 6
      model.visible = frustum.current.intersectsSphere(sphere)
      if (model.visible && !reduced) invalidate()
    })
  })
  return (
    <group ref={fleet} name="traffic">
      {services.map((s, i) => (
        <group
          key={i}
          userData={{ tram: s.kind === 'tram' }}
          position={[0, -0.018, tracks[s.lane]]}
          rotation-y={s.lane === 'west' ? Math.PI : 0}
        >
          <StaticParts>
            {s.kind === 'tram' ? <Tram /> : <Car color={s.color} />}
          </StaticParts>
        </group>
      ))}
    </group>
  )
}
