import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useState, type RefObject } from 'react'
import { Matrix4, Vector3 } from 'three'
import { friends } from './districtPlan'
import { dialogue } from './dialogue'

const hosts = Object.entries(friends)
type Props = { bubble: RefObject<HTMLDivElement | null> }

// The text clock is independent of the demand-rendered canvas.
export function Invitation({ bubble }: Props) {
  const [index, setIndex] = useState(0)
  const line = dialogue[index]
  useEffect(() => {
    const pref = matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number
    function update() {
      clearTimeout(timer)
      if (pref.matches) {
        setIndex(dialogue.length - 1)
        return
      }
      if (document.hidden) return
      timer = window.setTimeout(
        () => setIndex((i) => (i + 1) % dialogue.length),
        line.duration,
      )
    }
    update()
    pref.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearTimeout(timer)
      pref.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [line])
  return (
    <div
      ref={bubble}
      className="invitation"
      data-speaker={line.speaker}
      aria-hidden="true"
    >
      <span key={index}>
        {line.text}
        {'pause' in line && (
          <i className="pause">
            <b />
            <b />
            <b />
          </i>
        )}
      </span>
    </div>
  )
}

export function InvitationAnchor({ bubble }: Props) {
  const point = useMemo(() => new Vector3(), [])
  const last = useMemo(
    () => ({
      matrix: new Matrix4(),
      zoom: 0,
      width: 0,
      height: 0,
      element: null as HTMLDivElement | null,
    }),
    [],
  )
  useFrame(({ camera, size }) => {
    const el = bubble.current
    if (!el) return
    camera.updateMatrixWorld()
    if (
      last.element === el &&
      last.zoom === camera.zoom &&
      last.width === size.width &&
      last.height === size.height &&
      last.matrix.equals(camera.matrixWorld)
    )
      return
    last.matrix.copy(camera.matrixWorld)
    last.zoom = camera.zoom
    last.width = size.width
    last.height = size.height
    last.element = el
    const mobile = size.width <= 880 || matchMedia('(pointer: coarse)').matches
    const compact = mobile || camera.zoom < 75
    const width = compact ? 200 : 226
    // Stay above both heads while the speaker changes. The tail tracks the speaker.
    let top = Infinity
    let visible =
      camera.matrixWorld.elements[10] > 0.81 &&
      camera.zoom > Math.min(size.width / 23, size.height / 19)
    for (const [name, host] of hosts) {
      point.set(host.x, 0.06 + 2.15 * host.size, host.z).project(camera)
      const x = ((1 + point.x) * size.width) / 2
      top = Math.min(top, ((1 - point.y) * size.height) / 2)
      const left = Math.max(
        6,
        Math.min(x - width * (compact ? 0.84 : 0.72), size.width - width - 6),
      )
      visible = visible && x > left + 12 && x < left + width - 12
      el.style.setProperty('--' + name + '-x', left + 'px')
      el.style.setProperty('--' + name + '-tail', x - left + 'px')
    }
    el.style.opacity =
      visible && top > 112 && top < size.height - 20 ? '1' : '0'
    el.classList.toggle('compact', compact)
    el.style.width = width + 'px'
    el.style.setProperty('--y', top - 17 + 'px')
  })
  return null
}
