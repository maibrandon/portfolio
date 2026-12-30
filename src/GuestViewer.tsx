import { ContextRecovery, type ContextStatus } from './ContextRecovery'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { gsap } from 'gsap'
import { useRef, useEffect, useState } from 'react'
import { MathUtils, type Group } from 'three'
import { viewerGaze } from './viewerGaze'
import { GuestBody, trousers } from './GuestBody'
import { FriendLegs } from './FriendModel'
import type { Person } from './world'

function HeadTracking({
  model,
  busy,
}: {
  model: React.RefObject<Group | null>
  busy: () => boolean
}) {
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  const pointer = useRef<{ dx: number; dy: number } | null>(null)
  const joint = useRef<{ rotation: Group['rotation']; rest: number } | null>(
    null,
  )
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const events = new AbortController()
    const options = { signal: events.signal }
    function reset() {
      pointer.current = null
      invalidate()
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse' || reduced.matches || e.buttons) return
      const rect = canvas.getBoundingClientRect()
      pointer.current = {
        dx: (e.clientX - rect.left - rect.width / 2) / window.innerWidth,
        dy: (e.clientY - rect.top - rect.height * 0.31) / window.innerHeight,
      }
      invalidate()
    }
    window.addEventListener('pointermove', move, options)
    window.addEventListener('blur', reset, options)
    canvas.addEventListener('pointerdown', reset, options)
    document.documentElement.addEventListener('pointerleave', reset, options)
    reduced.addEventListener('change', reset, options)
    return () => events.abort()
  }, [canvas, invalidate])

  useFrame((_, delta) => {
    const body = model.current
    if (!body) return
    if (!joint.current) {
      const neck = body.getObjectByName('neck')
      if (!neck) return
      joint.current = { rotation: neck.rotation, rest: neck.rotation.y }
    }
    const { rotation, rest } = joint.current
    const cursor = pointer.current
    const { x, y } =
      cursor && !busy()
        ? viewerGaze(cursor.dx, cursor.dy, body.rotation.y, rest)
        : { x: 0, y: rest }
    const dt = Math.min(delta, 0.05)
    rotation.x = MathUtils.damp(rotation.x, x, 10, dt)
    rotation.y = MathUtils.damp(rotation.y, y, 10, dt)
    if (Math.abs(rotation.x - x) + Math.abs(rotation.y - y) > 0.001)
      invalidate()
  })
  return null
}

export default function GuestViewer({ p }: { p: Person }) {
  const [context, report] = useState<ContextStatus>('ready')
  const model = useRef<Group>(null)
  const draw = useRef(() => {})
  const drag = useRef<{ id: number; x: number } | null>(null)
  const tween = useRef<gsap.core.Tween | null>(null)
  useEffect(
    () => () => {
      tween.current?.kill()
    },
    [],
  )
  function rotate(delta: number, intro = false) {
    const target = model.current?.rotation
    if (!target) return
    tween.current?.kill()
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce && intro) return
    tween.current = gsap.to(target, {
      y: target.y + delta,
      duration: reduce ? 0 : intro ? 2.7 : 0.35,
      ease: intro ? 'power1.inOut' : 'power2.out',
      onUpdate: () => draw.current(),
      onComplete: () => draw.current(),
    })
  }
  return (
    <div
      className="guest-viewer"
      style={{ visibility: context === 'ready' ? 'visible' : 'hidden' }}
      role="group"
      aria-label={p.name}
      onTouchStart={(e) => e.stopPropagation()}
    >
      <div
        className="turntable"
        aria-hidden="true"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          tween.current?.kill()
          drag.current = { id: e.pointerId, x: e.clientX }
        }}
        onLostPointerCapture={() => (drag.current = null)}
        onPointerMove={(e) => {
          const start = drag.current
          if (!start || start.id !== e.pointerId || !model.current) return
          model.current.rotation.y +=
            ((e.clientX - start.x) * Math.PI * 2) / e.currentTarget.clientWidth
          start.x = e.clientX
          draw.current()
        }}
      >
        <Canvas
          frameloop="demand"
          dpr={[1, 2]}
          flat
          camera={{ position: [0, 0, 5.9], fov: 25 }}
          onCreated={({ invalidate }) => {
            draw.current = () => invalidate()
          }}
        >
          <ContextRecovery report={report} />
          <hemisphereLight intensity={1.65} groundColor="#d79a77" />
          <directionalLight
            position={[3, 5, 4]}
            intensity={2.25}
            color="#fff1d6"
          />
          <directionalLight
            position={[-3, 3, -3]}
            intensity={3}
            color="#ffd693"
          />
          <group
            ref={(node) => {
              model.current = node
              if (node && !tween.current && !drag.current)
                rotate(2 * Math.PI, true)
            }}
            position-y={-1.1}
            rotation-y={-0.19}
            dispose={null}
          >
            <FriendLegs barney={p.name === 'Barney'} pants={trousers(p)} />
            <GuestBody p={p} />
          </group>
          <HeadTracking
            model={model}
            busy={() => !!drag.current || !!tween.current?.isActive()}
          />
        </Canvas>
      </div>
      <div className="rotate-controls">
        {[-1, 1].map((dir) => (
          <button
            key={dir}
            aria-label={'Rotate ' + p.name + (dir < 0 ? ' left' : ' right')}
            onClick={() => rotate((dir * Math.PI) / 4)}
          >
            <svg
              aria-hidden="true"
              width="36"
              height="22"
              viewBox="0 0 36 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                transform={dir > 0 ? 'translate(36 0) scale(-1 1)' : undefined}
                d="M33 7Q21 15 3 11M10 6L3 11L9 18"
              />
            </svg>
          </button>
        ))}
      </div>
    </div>
  )
}
