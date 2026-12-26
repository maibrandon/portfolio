import { useState } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Exterior } from './Exterior'
import { Interior } from './Interior'
import { people, views } from './world'
import * as T from 'three'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function Camera({ page, entering }: { page: string; entering: boolean }) {
  const { camera, size, invalidate } = useThree()
  useLayoutEffect(() => {
    const view =
      page === 'Home' || page === 'Overview' ? views[page] : views.Booth
    const guest = people.find((p) => p.section === page)
    const wide = size.width > 880
    const zoom = Math.min(size.width / view.width, size.height / view.height)
    const target = new T.Vector3(...view.target)
    const offset = new T.Vector3(...view.eye).sub(target)
    if (guest) target.set(guest.x + (wide ? 1.8 : 0), wide ? 2 : 1, guest.z)
    if (entering) target.set(1.41, 1.56, 3.4)
    const end = target.clone().add(offset)
    const pose = {
      progress: 0,
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      zoom: camera.zoom,
    }
    const from = camera.quaternion.clone()
    const to = new T.Quaternion().setFromRotationMatrix(
      new T.Matrix4().lookAt(end, target, camera.up),
    )
    const tween = gsap.to(pose, {
      progress: 1,
      x: end.x,
      y: end.y,
      z: end.z,
      zoom: zoom * (entering ? 5 : guest ? 2 : 1),
      duration: reduced() || camera.zoom === 1 ? 0 : entering ? 0.84 : 0.62,
      ease: entering ? 'power3.in' : 'power3.out',
      onUpdate: () => {
        camera.position.set(pose.x, pose.y, pose.z)
        camera.quaternion.slerpQuaternions(from, to, pose.progress)
        camera.zoom = pose.zoom
        camera.updateProjectionMatrix()
        invalidate()
      },
    })
    return () => {
      tween.kill()
    }
  }, [size, page, entering, camera, invalidate])
  return null
}
export function Stage({ page, go }: { page: string; go: (s: string) => void }) {
  const [entering, setEntering] = useState(false)
  const [overview, setOverview] = useState(false)
  const home = page === 'Home'
  const scene = home && overview ? 'Overview' : page
  const wheel = useRef({ last: -Infinity, delta: 0, handled: false })
  const touch = useRef(0)
  function zoom(inward: boolean) {
    if (entering) return
    if (!home) {
      if (!inward) go('Home')
    } else if (!inward) setOverview(true)
    else if (overview) setOverview(false)
    else enter()
  }
  const el = useRef<HTMLDivElement>(null)
  function enter() {
    if (reduced()) return go('Booth')
    if (entering) return
    setEntering(true)
    gsap.to(el.current, {
      delay: 0.52,
      opacity: 0,
      duration: 0.32,
      ease: 'power3.in',
      onComplete: () => go('Booth'),
    })
  }
  useLayoutEffect(() => {
    setEntering(false)
    setOverview(false)
    gsap.killTweensOf(el.current)
    if (page === 'Home' || page === 'Booth')
      gsap.fromTo(
        el.current,
        { scale: 0.9, opacity: 0 },
        { scale: 1, opacity: 1, duration: reduced() ? 0 : 0.48 },
      )
    else gsap.set(el.current, { opacity: 1, scale: 1 })
    document.body.style.cursor = ''
  }, [page])
  return (
    <>
      <div
        ref={el}
        className="scene"
        onTouchStart={(e) => {
          touch.current = e.touches.length === 1 ? e.touches[0].clientY : 0
        }}
        onTouchEnd={(e) => {
          const dy = touch.current - e.changedTouches[0].clientY
          if (touch.current && Math.abs(dy) > 55) zoom(dy > 0)
          touch.current = 0
        }}
        onWheel={(e) => {
          if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
          // Treat trackpad momentum as part of the same camera step.
          const gesture = wheel.current
          if (e.timeStamp - gesture.last > 200) {
            gesture.delta = 0
            gesture.handled = false
          }
          gesture.last = e.timeStamp
          gesture.delta += e.deltaY * (e.deltaMode === 0 ? 1 : 16)
          if (!gesture.handled && Math.abs(gesture.delta) >= 8) {
            gesture.handled = true
            zoom(gesture.delta > 0)
          }
        }}
      >
        <Canvas
          orthographic
          shadows
          frameloop="demand"
          dpr={[1, 1.65]}
          gl={{ toneMapping: T.NoToneMapping }}
        >
          <Camera page={scene} entering={entering} />
          <hemisphereLight
            args={
              home ? ['#ffefe0', '#b9a698', 0.98] : ['#ffeae5', '#bd90b2', 1.55]
            }
          />
          <directionalLight
            position={home ? [4, 9, 7] : [4, 9, -5]}
            color={home ? '#eee1c9' : '#adc7ff'}
            intensity={home ? 0.83 : 2}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
          />
          {page === 'Home' ? <Exterior enter={enter} /> : <Interior go={go} />}
        </Canvas>
      </div>
      {(home || page === 'Booth') && (
        <div className="zoom" role="group" aria-label="Pub camera">
          <button
            aria-label={
              home ? 'Zoom out to whole building' : 'Zoom out to street'
            }
            disabled={home && overview}
            onClick={() => zoom(false)}
          >
            −
          </button>
          {home && (
            <button
              aria-label={overview ? 'Zoom in to entrance' : 'Zoom in to booth'}
              onClick={() => zoom(true)}
            >
              +
            </button>
          )}
        </div>
      )}
      {home && (
        <>
          <div className="shade" />
          <footer>
            <button className="action" onClick={enter}>
              Enter the pub →
            </button>
            <div className="hint">
              {overview
                ? 'Scroll down to approach'
                : 'Scroll down to enter · up to zoom out'}
            </div>
          </footer>
          <button className="skip" onClick={() => go('Booth')}>
            Skip intro ↠
          </button>
        </>
      )}
    </>
  )
}
