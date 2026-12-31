import { TextureContextError } from './sceneFailure'
import { cube, sphere, tube } from './batch'
import { useEffect, useMemo } from 'react'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type XYZ = [number, number, number]
export const row = (n: number, f: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => <group key={i}>{f(i)}</group>)
const mats = new Map<string, T.Material>()
function material(c: string) {
  if (!mats.has(c))
    mats.set(
      c,
      c.startsWith('!')
        ? new T.MeshBasicMaterial({ color: c.slice(1), toneMapped: false })
        : new T.MeshStandardMaterial({ color: c }),
    )
  return mats.get(c)!
}
export function box(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
  r = 0,
) {
  return r ? (
    <Round p={[x, y, z]} size={[w, h, d]} c={c} r={r} />
  ) : (
    <mesh
      position={[x, y, z]}
      geometry={cube}
      material={material(c)}
      scale={[w, h, d]}
      castShadow
      receiveShadow
      dispose={null}
    />
  )
}
function Round({ p, size, c, r }: { p: XYZ; size: XYZ; c: string; r: number }) {
  const geo = useMemo(() => new RoundedBoxGeometry(...size, 2, r), [...size, r])
  // This geometry belongs to this instance, unlike the shared primitives.
  useEffect(() => () => geo.dispose(), [geo])
  return (
    <mesh
      position={p}
      geometry={geo}
      material={material(c)}
      castShadow
      receiveShadow
    />
  )
}
export function ball(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  c: string,
) {
  return (
    <mesh
      position={[x, y, z]}
      geometry={sphere}
      material={material(c)}
      scale={[w, h, d]}
      castShadow
      receiveShadow
      dispose={null}
    />
  )
}
export function cyl(
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  c: string,
) {
  return (
    <mesh
      position={[x, y, z]}
      geometry={tube}
      material={material(c)}
      scale={[r, h, r]}
      castShadow
      receiveShadow
      dispose={null}
    />
  )
}
export function paint(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  const context = a.getContext('2d')
  if (!context) throw new TextureContextError('Could not create texture canvas')
  draw(context)
  const t = new T.CanvasTexture(a)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export const halo = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, '#ffce69')
  g.addColorStop(0.25, '#ff8a234f')
  g.addColorStop(1, '#ff672000')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 128)
})
export function glow(x: number, y: number, z: number, s: number) {
  return (
    <sprite position={[x, y, z]} scale={[s, s, 1]}>
      <spriteMaterial
        map={halo}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
      />
    </sprite>
  )
}
export const brick = paint(1024, 512, (c) => {
  c.fillStyle = '#392f2a'
  c.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 22; i++)
    for (let j = -1; j < 16; j++) {
      c.fillStyle = ['#67463a', '#755246', '#654638', '#593d36', '#714c40'][
        Math.abs(i * 13 + j * 7 + i * j) % 5
      ]
      c.beginPath()
      c.roundRect(j * 64 + (i % 2) * 32, i * 24, 62, 22, 3)
      c.fill()
    }
})
export const sign = paint(1024, 192, (c) => {
  c.fillStyle = '#102e24'
  c.fillRect(0, 0, 1024, 192)
  c.strokeStyle = '#bf985a'
  c.lineWidth = 3
  c.strokeRect(9, 9, 1006, 174)
  c.lineWidth = 1
  c.strokeRect(16, 16, 992, 160)
  c.textAlign = 'center'
  c.font = '118px Georgia'
  c.fillStyle = '#f3d499'
  c.shadowColor = '#080e09'
  c.shadowOffsetY = 5
  c.fillText('Brandon’s Pub', 512, 134)
  c.font = '42px Georgia'
  for (const x of [78, 946]) c.fillText('✦', x, 110)
})
export const glass = paint(512, 384, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 384)
  g.addColorStop(0, '#ab6534')
  g.addColorStop(0.28, '#ffeab3')
  g.addColorStop(0.72, '#e99650')
  g.addColorStop(1, '#783922')
  c.fillStyle = g
  c.fillRect(0, 0, 512, 384)
  c.filter = 'blur(6px)'
  for (let i = 0; i < 22; i++) {
    const y = 355 - ((i * 37) % 86)
    c.fillStyle = ['#6d2f20', '#413a20', '#ae5525'][i % 3]
    c.fillRect(i * 24, y, 18, 130)
    c.fillRect(i * 24 + 6, y - 21, 7, 28)
  }
  c.filter = 'none'
  for (let i = 0; i < 24000; i++) {
    c.fillStyle = i % 2 ? '#fff9d927' : '#461d1420'
    c.fillRect((i * 113) % 512, (i * i * 17) % 389, 2, 2)
  }
})
export const neon = paint(384, 160, (c) => {
  c.lineWidth = 6
  c.strokeStyle = c.shadowColor = '#f06248'
  c.shadowBlur = 14
  c.beginPath()
  c.ellipse(192, 80, 173, 62, 0, 0, Math.PI * 2)
  c.stroke()
  c.stroke()
  c.font = 'bold 73px Arial'
  c.textAlign = 'center'
  c.fillStyle = '#b1ffe1'
  c.shadowColor = '#16f5a8'
  c.fillText('OPEN', 192, 105)
})

// Transparent light around the frame keeps the actual door geometry visible.
export const doorLight = paint(512, 768, (c) => {
  c.shadowColor = '#ffa51c'
  c.strokeStyle = '#fff5ac'
  c.lineWidth = 9
  c.beginPath()
  c.roundRect(52, 55, 408, 658, 10)
  for (const blur of [52, 38, 26, 16, 8]) {
    c.shadowBlur = blur
    c.stroke()
  }
})
export const paving = paint(512, 512, (c) => {
  c.fillStyle = '#2c2622'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 16; i++) {
    c.fillStyle = ['#756456', '#756150', '#7e6b58'][(i * 7) % 3]
    c.fillRect((i % 4) * 128, Math.floor(i / 4) * 128, 126, 126)
  }
})
paving.wrapS = paving.wrapT = T.RepeatWrapping
paving.repeat.set(48, 60)
