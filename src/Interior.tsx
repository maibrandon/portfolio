import { useState, Suspense } from 'react'
import { Html, Clone, useGLTF } from '@react-three/drei'
import { box, ball, cyl, row, glow } from './parts'
import { people, props, type Person } from './world'

const wood = '#5e2f22',
  brass = '#d59137',
  leather = '#a91929'
function Bar() {
  return (
    <>
      {box(0, 1, -2.73, 10, 2, 1, wood)}
      {box(0, 2, -2.73, 10.3, 0.21, 1.35, '#ad5d2c', 0.08)}
      {row(2, (j) => (
        <group position={[0, 2.7 + j * 1.08, -3.64]}>
          {box(0, 0, 0, 9.6, 0.14, 0.6, wood)}
          {row(22, (i) => (
            <group
              position={[(i - 10.5) * 0.42, 0, 0]}
              scale-y={0.8 + ((i * 7) % 5) * 0.08}
            >
              {cyl(
                0,
                0.3,
                0,
                0.12,
                0.46,
                ['#265436', '#962e17', '#324646', '#834516'][i % 4],
              )}
              {cyl(0, 0.59, 0, 0.055, 0.24, '#254634')}
              {cyl(0, 0.32, 0, 0.122, 0.17, i % 3 ? '#ffc065' : '#ffedbe')}
            </group>
          ))}
        </group>
      ))}
      {row(3, (i) => (
        <group position={[(i - 1) * 3.7, 4.3, -1.5]}>
          {cyl(0, 0.61, 0, 0.029, 1.2, wood)}
          {ball(0, 0, 0, 0.52, 0.32, 0.52, brass)}
          {ball(0, -0.17, 0, 0.42, 0.23, 0.42, '!#fff2ac')}
          {glow(0, -0.3, 0.35, 2)}
          <pointLight
            position={[0, -0.32, 0.1]}
            intensity={12}
            color="#ffb04e"
            distance={6}
          />
        </group>
      ))}
    </>
  )
}
function Furniture() {
  return (
    <>
      {box(0, 0.46, 0, 7, 0.92, 1.65, wood, 0.1)}
      {box(0, 0.94, 0, 7, 0.28, 1.65, leather, 0.13)}
      {row(14, (i) =>
        box((i - 6.5) * 0.5, 1.38, -0.72, 0.51, 1.92, 0.47, leather, 0.17),
      )}
      {row(2, (i) => (
        <group position={[(i - 0.5) * 7.25, 0, 1.31]}>
          {box(0, 0.5, 0, 1.42, 1, 4, wood, 0.12)}
          {box(0, 0.99, 0, 1.42, 0.29, 4, leather, 0.14)}
          {box(i ? 0.68 : -0.68, 1.43, 0, 0.32, 1.9, 4, leather, 0.15)}
        </group>
      ))}
      {cyl(0, 0.86, 2.04, 0.32, 1.72, wood)}
      {cyl(0, 1.65, 2.04, 1.88, 0.19, brass)}
      {cyl(0, 1.78, 2.04, 1.92, 0.19, '#a65629')}
      {row(4, (i) => (
        <group
          position={[
            Math.sin(i * 1.57) * 1.3,
            1.88,
            2 + Math.cos(i * 1.57) * 0.93,
          ]}
        >
          {cyl(0, 0.21, 0, 0.145, 0.42, '#e59323')}
          {cyl(0, 0.43, 0, 0.15, 0.075, '#fff4d6')}
        </group>
      ))}
      {cyl(0, 2.05, 2, 0.13, 0.4, '#fff1c9')}
      {ball(0, 2.35, 2, 0.065, 0.15, 0.065, '!#ffef86')}
      {glow(0, 2.38, 2, 1)}
    </>
  )
}
function Figure({ p }: { p: Person }) {
  const skin = '#f5ae77'
  return (
    <>
      {row(2, (i) => (
        <group position={[i ? 0.22 : -0.22, 0, 0]}>
          {box(0, 0.18, 0.49, 0.37, 0.35, 1.23, '#25263b', 0.13)}
          {box(0, -0.16, 0.99, 0.36, 0.82, 0.36, '#25263b', 0.13)}
          {box(0, -0.61, 1.09, 0.39, 0.26, 0.58, '#261720', 0.1)}
        </group>
      ))}
      {box(0, 0.55, 0, 0.89, 1.1, 0.76, p.shirt, 0.27)}
      {row(2, (i) => (
        <group position={[i ? 0.51 : -0.51, 0, 0]}>
          {ball(0, 0.61, 0, 0.19, 0.43, 0.21, p.shirt)}
          {ball(0, 0.33, 0.16, 0.18, 0.18, 0.2, skin)}
          {ball(0, 1.46, 0, 0.17, 0.2, 0.18, skin)}
        </group>
      ))}
      {ball(0, 1.51, 0, 0.64, 0.64, 0.62, skin)}
      {ball(0, 1.87, -0.1, 0.69, 0.45, 0.65, p.hair)}
      {ball(-0.28, 1.97, 0.32, 0.41, 0.23, 0.32, p.hair)}
      {row(2, (i) =>
        ball(i ? 0.23 : -0.23, 1.54, 0.565, 0.055, 0.091, 0.045, '#281629'),
      )}
      {ball(0, 1.4, 0.59, 0.072, 0.063, 0.061, '#cc694a')}
      {p.name === 'Lily' && ball(0, 2.32, -0.19, 0.32, 0.34, 0.32, p.hair)}
      {p.name === 'Robin' &&
        row(2, (i) =>
          ball(i ? 0.59 : -0.59, 1.41, -0.07, 0.21, 0.72, 0.4, p.hair),
        )}
      {p.name === 'Ted' &&
        row(5, (i) =>
          ball(i * 0.22 - 0.45, 2.08, 0.18, 0.23, 0.23, 0.24, p.hair),
        )}
      {p.name === 'Barney' && box(0, 0.62, 0.4, 0.14, 0.72, 0.06, '#ffd384')}
    </>
  )
}
function Model({ url }: { url: string }) {
  return <Clone object={useGLTF(url).scene} />
}
function Guest({ p, go }: { p: Person; go: (s: string) => void }) {
  const [hover, set] = useState(false)
  return (
    <group
      position={[p.x, 1.09, p.z]}
      rotation-y={0.2 - p.x * 0.17}
      scale={hover ? 1.055 : 1}
      onPointerOver={(e) => {
        e.stopPropagation()
        set(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        set(false)
        document.body.style.cursor = ''
      }}
      onClick={(e) => {
        e.stopPropagation()
        set(false)
        go(p.section)
      }}
    >
      <Figure p={p} />
      {hover && (
        <Html center position={[0, 2.94, 0]} style={{ pointerEvents: 'none' }}>
          <div className="label">
            {p.name} · {p.section}
          </div>
        </Html>
      )}
    </group>
  )
}
export function Interior({ go }: { go: (s: string) => void }) {
  return (
    <>
      {box(0, -0.3, 0, 10.9, 0.55, 8.6, '#251721', 0.16)}
      {row(17, (i) =>
        box(0, 0, (i - 8) * 0.5, 10.7, 0.12, 0.48, i % 2 ? wood : '#824533'),
      )}
      {box(0, 2.54, -4.08, 10.7, 5, 0.31, '#244c3e')}
      {box(-5.2, 2.54, 0, 0.3, 5, 8.38, '#244c3e')}
      {row(3, (i) => (
        <group position={[-5, 3.19, i * 2 - 1]}>
          {box(0, 0, 0, 0.18, 1.7, 1.45, brass)}
          {box(0.1, 0, 0, 0.1, 1.51, 1.28, '#461f29')}
          {ball(0.2, 0, 0, 0.05, 0.53, 0.53, i % 2 ? brass : '#d45831')}
        </group>
      ))}
      <pointLight
        position={[0, 3.5, 3.7]}
        color="#ffcf93"
        intensity={14}
        distance={8}
      />
      <Bar />
      <Furniture />
      {people.map((p) => (
        <Guest key={p.name} {...{ p, go }} />
      ))}
      {props.map(({ url, position, scale, section }, i) => (
        <group
          key={i}
          position={position}
          scale={scale}
          onClick={section ? () => go(section) : undefined}
        >
          <Suspense fallback={null}>
            <Model url={url} />
          </Suspense>
        </group>
      ))}
    </>
  )
}
