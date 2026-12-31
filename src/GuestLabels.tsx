import { useFrame } from '@react-three/fiber'
import { useMemo, type RefObject } from 'react'
import { MathUtils, Vector3, type Group } from 'three'
import { SectionLettering } from './SectionLettering'
import { people } from './world'

type Labels = RefObject<HTMLDivElement | null>

export function GuestLabels({
  labels,
  go,
}: {
  labels: Labels
  go: (s: string) => void
}) {
  return (
    <div className="guest-labels" ref={labels}>
      {people.map((p) => (
        <button
          aria-label={p.section + ' · ' + p.name}
          key={p.section}
          onClick={() => go(p.section)}
        >
          <SectionLettering section={p.section} />
          <small>{p.name}</small>
        </button>
      ))}
    </div>
  )
}

// Project all five guests together so a close pair can share horizontal space.
export function LabelPositions({
  room,
  labels,
}: {
  room: RefObject<Group | null>
  labels: Labels
}) {
  const anchors = useMemo(
    () =>
      people
        .map((p, index) => ({
          p,
          index,
          point: new Vector3(),
          guest: undefined as Group | undefined,
          head: 0,
          x: 0,
          y: 0,
          bottom: 0,
          visible: false,
          previous: '',
        }))
        .sort((a, b) => Number(a.p.x !== 0) - Number(b.p.x !== 0)),
    [],
  )
  const touch = useMemo(() => matchMedia('(pointer: coarse)'), [])
  useFrame(({ camera, size }) => {
    if (!room.current || !labels.current) return
    const compact = size.width <= 600
    // Orthographic zoom is CSS pixels per world unit. Fade the group before
    // the booth shrinks enough to force a fourth row above the guests.
    const phone = compact && touch.matches && size.height > size.width
    const fadeStart = Math.min(28, size.width * 0.075)
    const opacity = phone
      ? MathUtils.smoothstep(camera.zoom, fadeStart - 4, fadeStart)
      : 1
    const width = compact ? 92 : 110
    const height = compact ? 48 : 56
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity
    for (const a of anchors) {
      a.guest ??= room.current.getObjectByName('guest-' + a.p.section) as Group
      if (!a.guest) return
      a.guest
        .localToWorld(a.point.set(0, a.p.name === 'Marshall' ? 2.95 : 2.78, 0))
        .project(camera)
      a.x = Math.round(((1 + a.point.x) * size.width) / 2)
      a.y = Math.round(((1 - a.point.y) * size.height) / 2)
      a.visible =
        a.x >= 0 && a.x <= size.width && a.y >= 0 && a.y <= size.height
      left = Math.min(left, a.x)
      right = Math.max(right, a.x)
      top = Math.min(top, a.y)
      bottom = Math.max(bottom, a.y)
      a.head = a.x
      a.bottom = a.y - 13
    }
    // Side-on views compress the booth even at the same zoom. Fade the
    // labels together when the guests occupy too little space on both axes.
    const spread = Math.max((right - left) / width, (bottom - top) / height)
    const alpha = phone ? opacity : MathUtils.smoothstep(spread, 1.65, 2.4)
    const layer = labels.current
    if (layer.style.opacity !== String(alpha)) {
      layer.style.opacity = String(alpha)
      layer.inert = alpha < 0.5
    }
    if (!alpha) return
    // Give the central and outer seats first choice. A small horizontal
    // adjustment keeps staggered rows close to the guests on narrow phones.
    const clamp = (x: number) =>
      Math.max(width / 2 + 3, Math.min(size.width - width / 2 - 3, x))
    for (const [i, a] of anchors.entries()) {
      const button = labels.current.children[a.index] as HTMLButtonElement
      if (a.visible) {
        a.x = clamp(a.head)
        // Nudge the outside seats away from their neighbours when possible.
        if (a.p.z > 0) {
          for (const other of anchors) {
            if (
              !other.visible ||
              other === a ||
              Math.abs(a.y - other.y) > height + 7
            )
              continue
            const dx = a.head - other.head
            if (Math.abs(dx) < width + 6 && Math.abs(dx) > width * 0.25) {
              a.x = clamp(
                a.head +
                  Math.sign(dx) *
                    Math.min(width * 0.25, width + 6 - Math.abs(dx)),
              )
              break
            }
          }
        }
        if (a.p.z === 0 && a.p.x !== 0) {
          const dx = a.head - anchors[0].head
          if (Math.abs(dx) < width * 0.55 && Math.abs(dx) > width * 0.35)
            a.x = clamp(
              anchors[0].head + Math.sign(dx) * Math.ceil(width * 0.55),
            )
        }
        for (let pass = 0; pass < i; pass++) {
          const before = a.bottom
          for (let j = 0; j < i; j++) {
            const other = anchors[j]
            if (
              other.visible &&
              Math.abs(a.x - other.x) < width + 6 &&
              Math.abs(a.bottom - other.bottom) < height + 7
            )
              a.bottom = other.bottom - height - 7
          }
          if (before === a.bottom) break
        }
        a.visible =
          a.bottom >= height + 3 && a.y - a.bottom <= 13 + 2 * (height + 7)
      }
      const position = a.visible
        ? [a.x, a.y, a.bottom, a.head, width].join(',')
        : 'hidden'
      if (position === a.previous) continue
      a.previous = position
      button.style.visibility = a.visible ? 'visible' : 'hidden'
      if (!a.visible) continue
      button.style.width = width + 'px'
      button.style.height = height + 'px'
      button.style.transform =
        'translate(' + (a.x - width / 2) + 'px,' + (a.bottom - height) + 'px)'
      button.style.setProperty('--offset', a.head - a.x + 'px')
      button.style.setProperty(
        '--stem',
        Math.min(64, a.y - a.bottom - 7) + 'px',
      )
    }
  })
  return null
}
