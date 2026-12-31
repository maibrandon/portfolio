import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Group, Material, Mesh, Sprite } from 'three'
import { wallOpacity } from './roomPlan'

export function Cutaway({
  yaw,
  children,
}: {
  yaw: number
  children: ReactNode
}) {
  const group = useRef<Group>(null!)
  const fade = useRef<(opacity: number) => void>(() => {})
  useLayoutEffect(() => {
    const root = group.current
    // StaticParts batches share materials with the furniture and other walls.
    // Use one local copy per material only during the translucent part of a turn.
    const copies = new Map<Material, Material>()
    const parts: { node: Mesh | Sprite; original: Material }[] = []
    root.visible = true
    root.traverseVisible((node) => {
      if (
        (node instanceof Mesh || node instanceof Sprite) &&
        !Array.isArray(node.material)
      ) {
        parts.push({ node, original: node.material })
      }
    })
    let previous = 1
    fade.current = (opacity) => {
      if (previous === opacity) return
      root.visible = opacity > 0
      const translucent = opacity > 0 && opacity < 1
      if (translucent !== (previous > 0 && previous < 1)) {
        for (const { node, original } of parts) {
          if (translucent && !copies.has(original)) {
            const copy = original.clone()
            copy.transparent = true
            copies.set(original, copy)
          }
          node.material = translucent ? copies.get(original)! : original
        }
      }
      if (translucent)
        for (const [original, copy] of copies)
          copy.opacity = original.opacity * opacity
      previous = opacity
    }
    return () => {
      fade.current(1)
      for (const copy of copies.values()) copy.dispose()
    }
  }, [children])
  useFrame(({ camera }) => {
    fade.current(wallOpacity(camera.matrixWorld.elements, yaw))
  })
  return <group ref={group}>{children}</group>
}
