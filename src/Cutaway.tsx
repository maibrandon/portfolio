import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { Group, Material, Mesh, MeshBasicMaterial, Sprite } from 'three'
import { buildingOpacity } from './districtPlan'
import { wallOpacity } from './roomPlan'

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
// Compare the flat treatment with ?fade=uniform.
const uniformFade =
  new URLSearchParams(location.search).get('fade') === 'uniform'

// District batches use world-space instance transforms. Share the same height
// ramp across the masonry, windows, trim and roof so the seams stay aligned.
function fadeBuilding(
  material: Material,
  height: number,
  amount: { value: number },
) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.fadeAmount = amount
    shader.uniforms.roofHeight = { value: height }
    shader.uniforms.windowDim = {
      value: material instanceof MeshBasicMaterial ? 0.5 : 0,
    }
    shader.uniforms.flatFade = { value: uniformFade }
    shader.vertexShader =
      `varying float buildingY;
      ` +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
        #include <project_vertex>
        buildingY = (instanceMatrix * vec4(transformed, 1.0)).y;
      `,
      )
    shader.fragmentShader =
      `
      varying float buildingY;
      uniform float fadeAmount;
      uniform float roofHeight;
      uniform float windowDim;
      uniform bool flatFade;
    ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float level = smoothstep(0.0, 0.8 * roofHeight, buildingY);
      float alpha = flatFade ? 0.20 : mix(0.42, 0.14, level);
      diffuseColor.a *= mix(1.0, alpha, fadeAmount);
      outgoingLight *= 1.0 - windowDim * fadeAmount;
      #include <opaque_fragment>
    `,
      )
  }
}

export function Cutaway({
  yaw,
  lot,
  children,
}: {
  children: ReactNode
} & (
  | { yaw: number; lot?: never }
  | { lot: readonly [number, number, number, number, number]; yaw?: never }
)) {
  const group = useRef<Group>(null!)
  const fade = useRef<(opacity: number) => void>(() => {})
  const amount = useRef({ value: 0 })
  useLayoutEffect(() => {
    const root = group.current
    // Keep shared originals opaque and reuse local copies during fades.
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
    let usingCopies = false
    let previous = 1
    fade.current = (opacity) => {
      if (previous === opacity) return
      root.visible = !!lot || opacity > 0
      const translucent = root.visible && opacity < 1
      if (translucent !== usingCopies) {
        usingCopies = translucent
        for (const { node, original } of parts) {
          if (translucent && !copies.has(original)) {
            const copy = original.clone()
            copy.transparent = true
            if (lot) fadeBuilding(copy, lot[4], amount.current)
            copies.set(original, copy)
          }
          node.material = translucent ? copies.get(original)! : original
        }
      }
      if (translucent && !lot)
        for (const [original, copy] of copies)
          copy.opacity = original.opacity * opacity
      previous = opacity
    }
    return () => {
      fade.current(1)
      for (const copy of copies.values()) copy.dispose()
    }
  }, [children, lot])
  useFrame(({ camera, invalidate }, delta) => {
    const matrix = camera.matrixWorld.elements
    if (!lot) return fade.current(wallOpacity(matrix, yaw))
    const target = 1 - buildingOpacity(matrix, lot)
    const current = amount.current.value
    // Settle in roughly 300ms while allowing immediate direction changes.
    const remaining = (current - target) * Math.exp(-18 * delta)
    if (Math.abs(remaining) > 0.005 && !reducedMotion.matches) {
      amount.current.value = target + remaining
      invalidate()
    } else {
      amount.current.value = target
    }
    fade.current(1 - amount.current.value)
  })
  return <group ref={group}>{children}</group>
}
