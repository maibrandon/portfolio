import { Suspense } from 'react'
import { Clone, useGLTF } from '@react-three/drei'
import { props, type SceneName } from './world'

export function Model({ url }: { url: string }) {
  return <Clone object={useGLTF(url).scene} />
}

export function SceneProps({
  scene,
  go,
}: {
  scene: SceneName
  go: (section: string) => void
}) {
  return (
    <>
      {props
        .filter((p) => p.scene === scene)
        .map(({ url, position, scale, section }, i) => (
          <group
            key={scene + '-' + i}
            position={position}
            scale={scale}
            onClick={
              section
                ? (e) => {
                    e.stopPropagation()
                    go(section)
                  }
                : undefined
            }
          >
            <Suspense fallback={null}>
              <Model url={url} />
            </Suspense>
          </group>
        ))}
    </>
  )
}
