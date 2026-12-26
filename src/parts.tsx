import { useMemo } from 'react'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

export type XYZ = [number, number, number]
export const row = (n: number, f: (i: number) => React.ReactNode) =>
  Array.from({ length: n }, (_, i) => <group key={i}>{f(i)}</group>)
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 18, 14),
  tube = new T.CylinderGeometry(1, 1, 1, 24)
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
function paint(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
) {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  draw(a.getContext('2d')!)
  const t = new T.CanvasTexture(a)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
const halo = paint(128, 128, (c) => {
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
  c.fillStyle = '#563741'
  c.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 22; i++)
    for (let j = -1; j < 16; j++) {
      c.fillStyle = ['#963f32', '#a4513d', '#873e35', '#733536', '#904234'][
        Math.abs(i * 13 + j * 7 + i * j) % 5
      ]
      c.beginPath()
      c.roundRect(j * 64 + (i % 2) * 32, i * 24, 62, 22, 3)
      c.fill()
    }
})
export const sign = paint(1024, 128, (c) => {
  c.fillStyle = '#103431'
  c.fillRect(0, 0, 1024, 128)
  c.strokeStyle = c.fillStyle = '#ffda8b'
  c.lineWidth = 3
  c.strokeRect(8, 8, 1008, 112)
  c.font = 'bold 69px Georgia'
  c.textAlign = 'center'
  c.shadowColor = '#ff9b40'
  c.shadowBlur = 12
  c.fillText('✦   THE NIGHT OWL   ✦', 512, 92)
})
export const glass = paint(128, 256, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#ff8724')
  g.addColorStop(0.48, '#fff3a6')
  g.addColorStop(1, '#e25b14')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 256)
  c.fillStyle = '#903818'
  for (let i = 0; i < 10; i++) {
    const y = 240 - ((i * 13) % 38)
    c.fillRect(i * 13, y, 10, 60)
    c.fillRect(i * 13 + 3, y - 11, 4, 12)
  }
})
