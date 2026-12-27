import { useFrame } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import { Vector3 } from 'three'
import { neighbours } from './districtPlan'

const host = neighbours.find((person) => person.pose === 'wave')!
const feet = new Vector3(host.x, 0.06, host.z)
const hat = new Vector3(host.x, 0.06 + 2.16 * host.size, host.z)

// Project only the speech tail. Keep the lettering at a readable CSS size.
export function InvitationAnchor({
  bubble,
}: {
  bubble: RefObject<HTMLDivElement | null>
}) {
  const point = useMemo(() => new Vector3(), [])
  useFrame(({ camera, size }) => {
    const el = bubble.current
    if (!el) return
    camera.updateMatrixWorld()
    point.copy(hat).project(camera)
    const x = ((1 + point.x) * size.width) / 2
    const y = ((1 - point.y) * size.height) / 2
    point.copy(feet).project(camera)
    const bottom = ((1 - point.y) * size.height) / 2
    const compact = camera.zoom < 46 && bottom + 100 < size.height
    const visible =
      camera.matrixWorld.elements[10] > 0.81 &&
      camera.zoom > Math.min(size.width / 23, size.height / 19) &&
      x > 22 &&
      x < size.width - 22 &&
      y > 148 &&
      y < size.height - 16
    el.style.opacity = visible ? '1' : '0'
    if (!visible) return
    el.classList.toggle('compact', compact)
    const tail = Math.min(compact ? 73 : 144, Math.max(22, x - 6))
    el.style.setProperty('--tail', tail + 'px')
    el.style.transform = compact
      ? `translate(${x - tail}px, ${bottom + 18}px)`
      : `translate(${x - tail}px, ${y - 21}px) translateY(-100%)`
  })
  return null
}
