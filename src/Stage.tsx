import { Darts } from './Darts'
import { darts, wallOpacity } from './roomPlan'
import { SceneArrow } from './SceneArrow'
import { ContextRecovery, type ContextStatus } from './ContextRecovery'
import { cx, cz, planDiameter } from './roomPlan'
import { PickupContext } from './usePickup'
import { Invitation, InvitationAnchor } from './Invitation'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useLayoutEffect, useRef, useState, useCallback, memo } from 'react'
import { useOrbitDrag } from './useOrbitDrag'
import {
  createOrbitInput,
  nearestAngle,
  dragTilt,
  planBlend,
  zoomTilt,
  tiltLimits,
  tiltedPolar,
} from './orbit'
import { gsap } from 'gsap'
import { DoorGlints, Exterior } from './Exterior'
import { SceneProps } from './SceneProps'
import { GuestLabels, LabelPositions } from './GuestLabels'
import { Interior } from './Interior'
import { boothProgress, openingProgress, people, views } from './world'
import * as T from 'three'
// Scrolling should update the camera without rebuilding hundreds of meshes.
const Room = memo(Interior)
const Building = memo(Exterior)
const { eye, target } = views.Overview
const overviewAngle = Math.atan2(eye[0] - target[0], eye[2] - target[2])
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// Interpolate the point of interest and orbit angles together so the
// building remains in frame even when a scroll reverses mid-turn.
function Camera({
  page,
  entering,
  progress,
  manual,
  yaw,
  limits,
  tilt,
}: {
  page: string
  entering: boolean
  progress: number
  manual: boolean
  yaw: number
  limits: React.RefObject<ReturnType<typeof tiltLimits>>
  tilt: number
}) {
  const { camera, size, invalidate, scene } = useThree()
  const pose = useRef({
    x: 0,
    y: 0,
    z: 0,
    theta: 0,
    phi: 0,
    radius: 1,
    logZoom: 0,
  })
  const previous = useRef<string | undefined>(undefined)
  useLayoutEffect(() => {
    const outside = page === 'Home'
    const pastOpening = outside && !entering && progress > openingProgress
    const view = !outside
      ? views.Booth
      : pastOpening
        ? views.Opening
        : views.Home
    const guest = people.find((p) => p.section === page)
    const wide = size.width > 880
    const fit = (v: typeof view) =>
      Math.min(size.width / v.width, size.height / v.height)
    const zoom = fit(view)
    let logZoom = Math.log(zoom)
    const target = new T.Vector3(...view.target)
    const orbit = new T.Spherical().setFromVector3(
      new T.Vector3(...view.eye).sub(target),
    )
    if (outside && !entering) {
      if (!pastOpening)
        target.y += Math.min(0.8, Math.max(0, size.height / zoom - 6) * 0.14)
      const t = pastOpening
        ? (progress - openingProgress) / (1 - openingProgress)
        : progress / openingProgress
      const far = pastOpening ? views.Overview : views.Opening
      const pivot = new T.Vector3(...far.target)
      const angle = new T.Spherical().setFromVector3(
        new T.Vector3(...far.eye).sub(pivot),
      )
      target.lerp(pivot, t)
      // Rotate both the offset focal point and the eye about the building center.
      target.applyAxisAngle(camera.up, yaw)
      orbit.theta = overviewAngle * progress + yaw
      orbit.phi = T.MathUtils.lerp(orbit.phi, angle.phi, t)
      limits.current = tiltLimits(orbit.phi)
      orbit.phi = tiltedPolar(orbit.phi, tilt)
      orbit.radius = T.MathUtils.lerp(orbit.radius, angle.radius, t)
      logZoom = T.MathUtils.lerp(logZoom, Math.log(fit(far)), t)
    }
    if (page === 'Booth') {
      const overhead = planBlend(progress)
      const reveal = T.MathUtils.smoothstep(progress, 0.45, 0.82)
      const framing = T.MathUtils.lerp(progress, 1, reveal)
      target.lerp(new T.Vector3(cx, 1.7, cz), framing)
      // Include the service counter in the opening shot. Ease back to the
      // booth for close inspection and to the room centre at overview scale.
      target.x += 1.95 * Math.sin(Math.PI * framing) ** 2
      orbit.theta = yaw + orbit.theta * (1 - overhead)
      // Wall clearance is handled by the room. Turning must never change
      // the user's pitch or narrow the range of the next vertical drag.
      const base = T.MathUtils.lerp(orbit.phi, 1.08, progress) * (1 - overhead)
      limits.current = tiltLimits(base, 0.16 * (1 - overhead))
      orbit.phi = tiltedPolar(base, tilt, limits.current)
      const wideZoom = Math.min(size.width, size.height) / planDiameter
      // Keep the booth scale stable during close orbits. Pull back to the
      // whole cutaway before tilting into the overhead view.
      const openingZoom = Math.min(size.width / 48, size.height / 26)
      logZoom = T.MathUtils.lerp(
        logZoom,
        Math.log(T.MathUtils.lerp(openingZoom, wideZoom, reveal)),
        framing,
      )
    }
    if (guest) {
      const actual = scene.getObjectByName('guest-' + page)?.position ?? guest
      target.set(actual.x + (wide ? 1.8 : 0), wide ? 2 : 1, actual.z)
    }
    if (entering) target.set(1.41, 1.56, 3.4)
    const current = pose.current
    const destination = {
      x: target.x,
      y: target.y,
      z: target.z,
      theta: nearestAngle(current.theta, orbit.theta),
      phi: orbit.phi,
      // Orthographic scale is independent of distance. Allow foreground road
      // to extend below the camera on tall screens without near clipping.
      radius: orbit.radius + 100,
      logZoom: logZoom + Math.log(entering ? 5 : guest ? 1.55 : 1),
    }
    function renderPose() {
      target.set(current.x, current.y, current.z)
      camera.position
        .setFromSphericalCoords(current.radius, current.phi, current.theta)
        .add(target)
      // At the zenith lookAt has no unique up vector. Preserve the heading
      // explicitly so a drag can still turn the plan through a full circle.
      if (current.phi < 0.001)
        camera.rotation.set(current.phi - Math.PI / 2, current.theta, 0, 'YXZ')
      else camera.lookAt(target)
      camera.zoom = Math.exp(current.logZoom)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      invalidate()
    }
    const last = previous.current
    previous.current = page
    if (!last || reduced()) {
      Object.assign(current, destination)
      renderPose()
      return
    }
    const turning =
      (outside && last === 'Home' && !entering) ||
      (page === 'Booth' && last === page)
    const tween = gsap.to(current, {
      ...destination,
      duration: turning ? (manual ? 0.105 : 1.55) : entering ? 0.84 : 0.62,
      ease: turning
        ? manual
          ? 'power2.out'
          : 'sine.inOut'
        : entering
          ? 'power3.in'
          : 'power3.out',
      onUpdate: renderPose,
    })
    return () => {
      tween.kill()
    }
  }, [
    size,
    page,
    entering,
    camera,
    invalidate,
    progress,
    manual,
    yaw,
    tilt,
    limits,
    scene,
  ])
  return null
}
function FirstFrame({ onReady }: { onReady: () => void }) {
  const sent = useRef(false)
  useFrame(() => {
    if (sent.current) return
    sent.current = true
    requestAnimationFrame(onReady)
  })
  return null
}

export function Stage({
  paused,
  page,
  go,
  onReady,
}: {
  paused: boolean
  onReady: () => void
  page: string
  go: (s: string) => void
}) {
  const [context, report] = useState<ContextStatus>('ready')
  const [entering, setEntering] = useState(false)
  const [progress, setProgress] = useState(openingProgress)
  const [manual, setManual] = useState(false)
  const [input] = useState(() => {
    const controls = createOrbitInput(overviewAngle)
    controls.reset(openingProgress)
    return controls
  })
  const home = page === 'Home'
  const dialog = useRef<HTMLDialogElement>(null)
  const [playing, play] = useState(false)
  const inGame = playing && !paused && page === 'Booth' && context === 'ready'
  useLayoutEffect(() => {
    if (inGame) dialog.current?.showModal()
    else dialog.current?.close()
  }, [inGame])
  const exploring =
    !playing && !paused && context === 'ready' && (home || page === 'Booth')
  const hinted = useRef(new Set<string>())
  const [showHint, setShowHint] = useState(false)
  const visitedBooth = useRef(false)
  const wheel = useRef(-Infinity)
  const limits = useRef({ min: 0, max: 0 })
  const [tilt, setTilt] = useState(0)
  function raise(dy: number, height: number) {
    if (!exploring || entering) return
    setManual(true)
    const bounds = limits.current
    if (bounds.min === bounds.max) return
    setTilt((value) => dragTilt(value, dy, height, bounds))
  }
  const [yaw, setYaw] = useState(0)
  function turn(delta: number) {
    if (!exploring || entering) return
    setManual(true)
    setYaw(input.turn(delta))
  }
  const { touching, pickup, ...drag } = useOrbitDrag(
    exploring,
    turn,
    raise,
    move,
  )
  useLayoutEffect(() => {
    if (!exploring || entering) return
    function key(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.shiftKey && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        raise(e.key === 'ArrowUp' ? 60 : -60, 760)
        return
      }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        turn(((e.key === 'ArrowLeft' ? -1 : 1) * Math.PI) / 12)
      }
      if (home && e.key === 'Escape') seek(0)
      if (!home && ['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        move(e.key === 'ArrowUp' ? 120 : -120, 1100, !e.repeat)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [home, exploring, entering])
  function seek(value: number) {
    setTilt(0)
    setYaw(0)
    input.reset(value)
    setManual(false)
    setProgress(value)
  }
  function move(delta: number, span: number, fresh: boolean, pinch = false) {
    if (!exploring || entering) return
    const from = input.progress
    const next = input.move(delta, span, home, fresh, pinch)
    if (next === 'enter') enter()
    else if (next === 'exit') {
      seek(0)
      go('Home')
    } else {
      setManual(true)
      if (!home) setTilt((value) => zoomTilt(value, from, next))
      setProgress(next)
      setYaw(input.yaw)
    }
  }
  const labels = useRef<HTMLDivElement>(null)
  const room = useRef<T.Group>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const aura = useRef<HTMLDivElement>(null)
  const el = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    // WebKit can elastically shrink the page before reporting a zoom change.
    // Limit cancellation to the canvas container so HTML panels remain zoomable.
    const scene = el.current!
    // Trackpads can emit WebKit gesture events without any screen touches.
    const cancel = (event: Event) => {
      if (touching.current) event.preventDefault()
    }
    const multiTouch = (event: TouchEvent) => {
      if (event.targetTouches.length > 1) event.preventDefault()
    }
    scene.addEventListener('gesturestart', cancel, { passive: false })
    scene.addEventListener('gesturechange', cancel, { passive: false })
    scene.addEventListener('touchmove', multiTouch, { passive: false })
    return () => {
      scene.removeEventListener('gesturestart', cancel)
      scene.removeEventListener('gesturechange', cancel)
      scene.removeEventListener('touchmove', multiTouch)
    }
  }, [touching])
  const enter = useCallback(() => {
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
  }, [entering, go])
  useLayoutEffect(() => {
    setEntering(false)
    // Start closer on portrait phones without changing the orbit or zoom limits.
    const phone = matchMedia(
      '(pointer: coarse) and (max-width: 600px) and (orientation: portrait)',
    ).matches
    const start = phone ? 0.16 : boothProgress
    // Books animate the camera independently. Keep the underlying orbit
    // (including its zoom gesture boundary) until we leave the room.
    if (page === 'Home') {
      if (visitedBooth.current) seek(0)
      visitedBooth.current = false
    } else if (page === 'Booth') {
      if (!visitedBooth.current) seek(start)
      visitedBooth.current = true
    }
    const hint =
      (page === 'Home' || page === 'Booth') && !hinted.current.has(page)
    setShowHint(hint)
    if (hint) hinted.current.add(page)
    gsap.killTweensOf(el.current)
    if (page === 'Home' || page === 'Booth')
      gsap.fromTo(
        el.current,
        { opacity: 0 },
        { opacity: 1, duration: reduced() ? 0 : 0.48 },
      )
    else gsap.set(el.current, { opacity: 1 })
    document.body.style.cursor = ''
  }, [page])
  return (
    <>
      <div
        ref={el}
        inert={context !== 'ready'}
        className={home ? 'scene' : 'scene indoors'}
        {...drag}
        onWheel={(e) => {
          if (
            pickup.current ||
            touching.current ||
            e.ctrlKey ||
            Math.abs(e.deltaX) > Math.abs(e.deltaY)
          )
            return
          const fresh = e.timeStamp - wheel.current > 200
          wheel.current = e.timeStamp
          const unit =
            e.deltaMode === 1
              ? 16
              : e.deltaMode === 2
                ? e.currentTarget.clientHeight
                : 1
          move(e.deltaY * unit, 1100, fresh)
        }}
      >
        <Canvas
          resize={{ offsetSize: true }}
          orthographic
          shadows
          frameloop={paused ? 'never' : 'demand'}
          dpr={[1, 1.65]}
          gl={{ toneMapping: T.NoToneMapping }}
        >
          <ContextRecovery report={report} />
          <FirstFrame onReady={onReady} />
          <Camera
            page={page}
            entering={entering}
            progress={progress}
            manual={manual}
            yaw={yaw}
            limits={limits}
            tilt={tilt}
          />
          <hemisphereLight
            args={
              home ? ['#ffefe0', '#b9a698', 0.98] : ['#ffebcd', '#bd9494', 0.92]
            }
          />
          <directionalLight
            position={home ? [4, 9, 7] : [3, 11, 4]}
            color={home ? '#eee1c9' : '#ffdfac'}
            intensity={home ? 0.83 : 0.86}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-10}
            shadow-camera-right={10}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
          />
          {page === 'Home' ? (
            <PickupContext.Provider value={entering ? null : pickup}>
              <Building enter={enter} aura={aura} />
            </PickupContext.Provider>
          ) : (
            <group ref={room}>
              <Room go={go} paused={paused || playing || page !== 'Booth'} />
              {exploring && (
                <mesh
                  position={[darts.boardX - 0.02, darts.y, darts.z]}
                  rotation-y={-Math.PI / 2}
                  onClick={(e) => {
                    if (
                      e.delta > 5 ||
                      wallOpacity(e.camera.matrixWorld.elements, -Math.PI / 2) <
                        0.5
                    )
                      return
                    e.stopPropagation()
                    document.body.style.cursor = ''
                    play(true)
                  }}
                  onPointerOver={() => {
                    document.body.style.cursor = 'pointer'
                  }}
                  onPointerOut={() => {
                    document.body.style.cursor = ''
                  }}
                >
                  <circleGeometry args={[1.38, 32]} />
                  <meshBasicMaterial visible={false} />
                </mesh>
              )}
            </group>
          )}
          {page === 'Booth' && <LabelPositions room={room} labels={labels} />}
          {home && !entering && <InvitationAnchor bubble={bubble} />}
          <SceneProps scene={home ? 'street' : 'booth'} go={go} />
        </Canvas>
        {page === 'Booth' && <GuestLabels labels={labels} go={go} />}
        {home && !entering && <Invitation bubble={bubble} />}
        {home && <DoorGlints aura={aura} />}
      </div>
      <dialog
        ref={dialog}
        aria-label="Pub darts"
        className="dart-dialog"
        onClose={() => play(false)}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {inGame && <Darts />}
        <button className="ink" onClick={() => dialog.current?.close()}>
          Back to booth
        </button>
      </dialog>
      {showHint && exploring && (
        <div
          key={page}
          className={home ? 'camera-hint street-hint' : 'camera-hint'}
          onAnimationEnd={() => setShowHint(false)}
        >
          {matchMedia('(pointer: coarse)').matches ? (
            <>
              Swipe to look around <span aria-hidden="true">✦</span> Pinch to
              zoom
            </>
          ) : (
            <>
              Drag to look around <span aria-hidden="true">✦</span> Scroll to
              zoom
            </>
          )}
        </div>
      )}
      {home && <div className="shade" />}
      {context !== 'ready' && (home || page === 'Booth') && (
        <div className="scene-recovery" role="status">
          {context === 'lost'
            ? 'Restoring the pub…'
            : 'The 3D view is unavailable.'}
          <p>You can still browse every section in Simplified Mode.</p>
          {context === 'stalled' && (
            <button onClick={() => location.reload()}>Reload the pub</button>
          )}
        </div>
      )}
      {(exploring || inGame) && (
        <div className="camera-keys">
          {!home && <button onClick={() => play(true)}>Play darts</button>}
          {!home && (
            <button
              onKeyDown={(event) => {
                if (event.repeat && event.key === 'Enter')
                  event.preventDefault()
              }}
              onClick={() =>
                room.current?.getObjectByName('thrower')?.userData.throwDart?.()
              }
            >
              Throw dart
            </button>
          )}
          <button
            className="scene-link"
            onClick={home ? enter : () => go('Home')}
            disabled={entering}
          >
            {home && 'Go inside'}
            <SceneArrow forward={home} />
            {!home && 'Outside'}
          </button>
          {home && <button onClick={() => go('Booth')}>Skip to booth</button>}
          {home &&
            (progress > 0 || yaw !== 0 || tilt !== 0 ? (
              <button onClick={() => seek(0)}>Approach entrance</button>
            ) : (
              <button onClick={() => seek(1)}>View whole building</button>
            ))}
        </div>
      )}
    </>
  )
}
