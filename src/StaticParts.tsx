import { useLayoutEffect, useRef, type ReactNode } from 'react'
import type { Group } from 'three'
import { batchParts } from './batch'

// Only wrap rigid, noninteractive scenery. The whole group may move, but
// children must stay fixed relative to it. Textures and lights stay separate.
export function StaticParts({ children }: { children: ReactNode }) {
  const root = useRef<Group>(null!)
  useLayoutEffect(() => batchParts(root.current), [children])
  return <group ref={root}>{children}</group>
}
