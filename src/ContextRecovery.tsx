import { useThree } from '@react-three/fiber'
import { useLayoutEffect } from 'react'

export type ContextStatus = 'ready' | 'lost' | 'stalled'

// Keep the renderer mounted so Three can rebuild its resources on restore.
export function ContextRecovery({ report }: { report: (state: ContextStatus) => void }) {
  const canvas = useThree((state) => state.gl.domElement)
  const invalidate = useThree((state) => state.invalidate)
  useLayoutEffect(() => {
    let timer: number | undefined
    function lost(event: Event) {
      event.preventDefault()
      clearTimeout(timer)
      report('lost')
      timer = window.setTimeout(() => report('stalled'), 6000)
    }
    function restored() {
      clearTimeout(timer)
      report('ready')
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', lost)
    canvas.addEventListener('webglcontextrestored', restored)
    return () => {
      clearTimeout(timer)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', restored)
    }
  }, [canvas, invalidate, report])
  return null
}
