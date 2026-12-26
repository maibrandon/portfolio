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
    const view = page === 'Home' ? views.Home : views.Booth
    const guest = people.find((p) => p.section === page)
    const wide = size.width > 880
    const zoom = Math.min(size.width / view.width, size.height / view.height)
    const target = new T.Vector3(...view.target)
    const offset = new T.Vector3(...view.eye).sub(target)
    if (guest) target.set(guest.x + (wide ? 1.8 : 0), wide ? 2 : 1, guest.z)
    if (entering) target.set(0, 1.6, 3.2)
    const end = target.clone().add(offset)
    const pose = {
      x: camera.position.x,
      y: camera.position.y,
      z: camera.position.z,
      zoom: camera.zoom,
    }
    const tween = gsap.to(pose, {
      x: end.x,
      y: end.y,
      z: end.z,
      zoom: zoom * (entering ? 5 : guest ? 2 : 1),
      duration: reduced() || camera.zoom === 1 ? 0 : entering ? 0.84 : 0.62,
      ease: entering ? 'power3.in' : 'power3.out',
      onUpdate: () => {
        camera.position.set(pose.x, pose.y, pose.z)
        camera.lookAt(camera.position.clone().sub(offset))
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
        className="absolute inset-0"
        onWheel={(e) => {
          if (e.deltaY > 4 && page === 'Home' && !gsap.isTweening(el.current))
            enter()
        }}
      >
        <Canvas
          orthographic
          shadows
          frameloop="demand"
          dpr={[1, 1.65]}
          gl={{ toneMapping: T.NoToneMapping }}
        >
          <Camera page={page} entering={entering} />
          <hemisphereLight args={['#ffeae5', '#bd90b2', 1.55]} />
          <directionalLight
            position={[4, 9, -5]}
            color="#adc7ff"
            intensity={2}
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
      {page === 'Home' && (
        <>
          <div className="snow" />
          <footer>
            <button className="action" onClick={enter}>
              Enter the pub →
            </button>
            <div className="hint">or scroll to enter</div>
          </footer>
          <button className="skip" onClick={() => go('Booth')}>
            Skip intro ↠
          </button>
        </>
      )}
    </>
  )
}
