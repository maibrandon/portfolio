import {
  useRef,
  useState,
  type TouchEvent,
  type PointerEvent,
  type MouseEvent,
} from 'react'
import { createTwoFingerGesture, pinchSpan, dragAngle, dragAxis } from './orbit'

import type { Pickup } from './usePickup'

type Drag = {
  id: number
  x: number
  y: number
  axis: ReturnType<typeof dragAxis>
}

export function useOrbitDrag(
  exploring: boolean,
  turn: (angle: number) => void,
  tilt: (dy: number, height: number) => void,
  zoom: (delta: number, span: number, fresh: boolean, pinch?: boolean) => void,
) {
  const [gesture] = useState(createTwoFingerGesture)
  const pickup = useRef<Pickup | null>(null)
  const touching = useRef(false)
  const active = useRef<Drag | null>(null)
  const suppressClick = useRef(false)
  function release(cancel: boolean) {
    pickup.current?.end(cancel)
    pickup.current = null
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (active.current?.id !== e.pointerId) return
    release(e.type !== 'pointerup')
    active.current = null
    delete e.currentTarget.dataset.dragging
  }
  function finishTouch(e: TouchEvent<HTMLDivElement>) {
    touching.current = e.targetTouches.length > 0
    gesture.end()
  }
  return {
    touching,
    pickup,
    // Touch events give both positions together, avoiding a zoom wobble
    // when two fingers move in parallel. Pointer events handle single drags.
    onTouchStartCapture(e: TouchEvent<HTMLDivElement>) {
      touching.current = true
      if (e.targetTouches.length !== 2) return gesture.end()
      active.current = null
      suppressClick.current = true
      delete e.currentTarget.dataset.dragging
      release(true)
      gesture.start(e.targetTouches[0], e.targetTouches[1])
    },
    onTouchMoveCapture(e: TouchEvent<HTMLDivElement>) {
      if (e.targetTouches.length !== 2) return
      const step = gesture.move(
        e.targetTouches[0],
        e.targetTouches[1],
        e.currentTarget.clientWidth,
      )
      if (step?.zoom) zoom(step.zoom, pinchSpan, step.fresh, true)
      if (exploring && step?.turn) turn(step.turn)
      if (exploring && step?.tilt) tilt(step.tilt, e.currentTarget.clientHeight)
    },
    onTouchEndCapture: finishTouch,
    onTouchCancelCapture: finishTouch,
    onPointerDownCapture(e: PointerEvent<HTMLDivElement>) {
      if (touching.current && e.pointerType !== 'touch') return
      if (!e.isPrimary) {
        release(true)
        suppressClick.current = true
        active.current = null
        delete e.currentTarget.dataset.dragging
        return
      }
      suppressClick.current = false
      if (e.button !== 0 || (!exploring && e.pointerType !== 'touch')) return
      active.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        axis: null,
      }
      // Capture on the original canvas so a stationary click still reaches R3F.
      if (e.target instanceof Element) e.target.setPointerCapture(e.pointerId)
    },
    onPointerMoveCapture(e: PointerEvent<HTMLDivElement>) {
      const drag = active.current
      if (!drag || drag.id !== e.pointerId) return
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y
      const fresh = drag.axis === null
      drag.axis ??= dragAxis(dx, dy, e.pointerType === 'touch')
      if (!drag.axis) return
      suppressClick.current = true
      if (pickup.current) {
        e.currentTarget.dataset.dragging = 'true'
        pickup.current.move(e.clientX, e.clientY)
        return
      }
      drag.x = e.clientX
      drag.y = e.clientY
      if (!exploring && drag.axis === 'vertical')
        zoom(-dy, e.currentTarget.clientHeight * 0.8, fresh)
      else if (exploring) {
        e.currentTarget.dataset.dragging = 'true'
        if (dx) turn(dragAngle(dx, e.currentTarget.clientWidth))
        if (dy) tilt(dy, e.currentTarget.clientHeight)
      }
    },
    onPointerUpCapture: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
    onClickCapture(e: MouseEvent<HTMLDivElement>) {
      if (suppressClick.current) {
        e.stopPropagation()
        suppressClick.current = false
      }
    },
  }
}
