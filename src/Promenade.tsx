import * as T from 'three'
import { Blocks, type Block } from './Blocks'
import { paint, halo } from './parts'
import { promenade, parkLights, lampSites } from './districtPlan'

const { length, width, posts, trees, benches } = promenade
const paving = paint(2048, 256, (c) => {
  c.scale(2048 / length, 256 / width)
  c.translate(length / 2, width / 2)
  c.fillStyle = '#453636'
  c.fillRect(-23, -3, 46, 6)
  for (let j = 0; j < 18; j++)
    for (let i = 0; i < 76; i++) {
      c.fillStyle = ['#735043', '#815c4c', '#774c3e', '#8d6451', '#7c574e'][
        Math.abs(i * 17 + j * 13 + i * j) % 5
      ]
      c.fillRect(i * 0.6 - 22.6 + (j % 2) * 0.3, j * 0.3 - 2.7, 0.57, 0.272)
    }
  for (const sign of [-1, 1]) {
    c.fillStyle = '#c9a475'
    for (const z of [1.18, 2.58]) c.fillRect(-22, z * sign - 0.052, 44, 0.104)
  }
  function pool(x: number, z: number, r: number, color: string) {
    const g = c.createRadialGradient(x, z, 0, x, z, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    c.fillStyle = g
    c.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  for (const x of posts)
    for (const side of [-1, 1]) pool(x, side * 2, 2.8, '#ffb543aa')
  for (const [x, z] of trees) pool(x, z, 1.1, '#281f19dd')
  for (const [x, sign] of benches) pool(x, sign * 1.94, 1.48, '#281f19bb')
})

const trim: Block[] = [],
  lights: Block[] = [],
  boughs: Block[] = [],
  cable: number[] = []
const iron = '#232c29',
  wood = '#a15935',
  gold = '#b79656'
for (const [x, side] of benches) {
  const z = side * 1.92
  for (const dx of [-1, 1]) {
    trim.push(
      [x + dx, 0.39, z, 0.13, 0.62, 0.65, iron],
      [x + dx, 0.98, z + side * 0.34, 0.095, 0.82, 0.1, iron],
      [x + dx, 0.83, z, 0.11, 0.1, 0.8, iron],
    )
  }
  for (let i = -1; i <= 1; i++) {
    trim.push(
      [x, 0.62, z + i * 0.23, 2.56, 0.11, 0.19, wood],
      [x, 1.09 + i * 0.18, z + side * 0.338, 2.56, 0.134, 0.09, wood],
    )
  }
}
function fir(x: number, z: number, s: number) {
  trim.push(
    [x, 0.34, z, 1.24, 0.55, 1.24, '#642f26'],
    [x, 0.56, z, 1.31, 0.09, 1.31, gold],
  )
  for (let j = 0; j < 4; j++) {
    const diameter = (2.16 - j * 0.32) * s
    boughs.push([
      x,
      0.57 + (j * 0.68 + 0.83) * s,
      z,
      diameter,
      1.78 * s,
      diameter,
      ['#184236', '#1d5946', '#27614a', '#3b7257'][j],
    ])
    for (let k = 0; k < 10; k++) {
      const a = ((k + j * 0.42) * Math.PI) / 5
      const radius = diameter * (0.47 - k * 0.017)
      lights.push([
        x + radius * Math.cos(a),
        0.73 + (j * 0.68 + k * 0.055) * s,
        z + radius * Math.sin(a),
        0.103,
        0.103,
        0.103,
        k % 3 ? '#ffe2a3' : '#ef5250',
      ])
    }
  }
  lights.push([x, 4.45 * s + 0.05, z, 0.27, 0.36, 0.27, '#ffda72'])
}
for (const tree of trees) fir(tree[0], tree[1], tree[2])
for (const [x, z, s] of parkLights.firs) fir(x, z - promenade.z, s)

function strand(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  bulbs: number,
  sag: number,
) {
  const point = (t: number) => [
    x1 + (x2 - x1) * t,
    4.54 - sag * 4 * t * (1 - t),
    z1 + (z2 - z1) * t,
  ]
  for (let i = 0; i < bulbs; i++) {
    const a = point(i / bulbs),
      b = point((i + 1) / bulbs)
    cable.push(...a, ...b)
    const [x, y, z] = point((i + 0.5) / bulbs)
    lights.push([
      x,
      y - 0.084,
      z,
      0.145,
      0.195,
      0.145,
      i % 3 ? '#fff0bc' : '#ffc469',
    ])
  }
}
function lantern(x: number, z: number) {
  trim.push(
    [x, 2.32, z, 0.112, 4.6, 0.112, iron],
    [x, 0.47, z, 0.26, 0.88, 0.26, iron],
    [x, 4.55, z, 0.33, 0.14, 0.33, gold],
    [x, 5.15, z, 0.5, 0.09, 0.5, iron],
  )
  lights.push([x, 4.88, z, 0.4, 0.51, 0.4, '#ffdf96'])
}
// World-space light pools share one transparent draw across the district.
const pools: [number, number, number][] = []
for (const [x, worldZ] of lampSites) {
  lantern(x, worldZ - promenade.z)
  pools.push([x, worldZ, 9])
}
const [near, far] = parkLights.rows.map((z) => z - promenade.z)
parkLights.columns.forEach((x, i) => {
  const previous = parkLights.columns[i - 1]
  for (const z of [near, far]) {
    lantern(x, z)
    pools.push([x, z + promenade.z, 10])
    if (i) strand(previous, z, x, z, Math.round((x - previous) * 1.6), 0.64)
  }
  if (i) strand(previous, i % 2 ? near : far, x, i % 2 ? far : near, 14, 1)
})
for (const [x, z] of parkLights.firs) pools.push([x, z, 9])
posts.forEach((x, i) => {
  for (const sign of [-1, 1]) {
    const z = 2.33 * sign
    lantern(x, z)
    if (i) strand(posts[i - 1], z, x, z, 10, 0.65)
  }
  if (i)
    strand(
      posts[i - 1],
      (i % 2 ? -1 : 1) * 2.33,
      x,
      (i % 2 ? 1 : -1) * 2.33,
      13,
      1.01,
    )
})
// Use the same light batch for the garlands above the storefronts.
const greenery: Block[] = []
function garland(
  left: number,
  right: number,
  y: number,
  depth: number,
  swags: number,
) {
  const count = swags * 13
  for (let i = 0; i <= count; i++) {
    const t = i / count
    const x = left + t * (right - left)
    const height = y - 0.31 * Math.sin(Math.PI * swags * t) ** 2
    const z = depth - promenade.z
    greenery.push([
      x,
      height,
      z,
      ((right - left) / count) * 1.76,
      0.24,
      0.23,
      i % 2 ? '#24543c' : '#183e30',
    ])
    if (i % 13 === 0)
      greenery.push([x, height - 0.047, z + 0.14, 0.24, 0.24, 0.19, '#ad2631'])
    else
      lights.push([
        x,
        height - 0.078,
        z + 0.134,
        0.088,
        0.117,
        0.088,
        i % 4 ? '#ffe1a3' : '#ff6451',
      ])
  }
}
garland(-5.94, -2.99, 3.89, 4.31, 1)
garland(-2.94, 2.94, 4.24, 3.66, 2)
garland(3.04, 5.96, 7.12, -1.04, 1)
garland(-18.86, -7.14, 2.92, 3.97, 4)
garland(7.18, 18.82, 3.92, 4.05, 4)
const wires = new T.BufferGeometry()
wires.setAttribute('position', new T.Float32BufferAttribute(cable, 3))

// Batch all light halos into a single set of camera-facing quads. Their
// screen size follows the orthographic zoom just like the physical bulbs.
const sprites = new T.InstancedBufferGeometry()
const quad = new T.PlaneGeometry()
sprites.index = quad.index
sprites.setAttribute('position', quad.attributes.position)
sprites.setAttribute('uv', quad.attributes.uv)
sprites.setAttribute(
  'bulb',
  new T.InstancedBufferAttribute(
    new Float32Array(lights.flatMap(([x, y, z, w]) => [x, y, z, w * 7.6])),
    4,
  ),
)
sprites.instanceCount = lights.length
const halos = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  uniforms: { halo: { value: halo } },
  vertexShader: `attribute vec4 bulb;
 varying vec2 vUv;
 void main(){
   vUv=uv;
   vec4 p=modelViewMatrix*vec4(bulb.xyz,1.);
   p.xy+=position.xy*bulb.w;
   // Bring the halo in front of its own lantern housing.
   p.z+=bulb.w > 2.8 ? .42 : .1;
   gl_Position=projectionMatrix*p;
 }`,
  fragmentShader: `uniform sampler2D halo;
 varying vec2 vUv;
 void main(){
   gl_FragColor=texture2D(halo,vUv);
   #include <colorspace_fragment>
 }`,
})
const poolMesh = new T.InstancedMesh(
  new T.PlaneGeometry().rotateX(-Math.PI / 2),
  new T.MeshBasicMaterial({
    map: halo,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.68,
  }),
  pools.length,
)
pools.forEach(([x, z, diameter], i) => {
  poolMesh.setMatrixAt(
    i,
    new T.Matrix4()
      .makeScale(diameter, 1, diameter)
      .setPosition(x, 0.155, z - promenade.z),
  )
})
export function Promenade() {
  return (
    <group position-z={promenade.z}>
      <mesh rotation-x={-Math.PI / 2} position-y={0.074}>
        <planeGeometry args={[length, width]} />
        <meshBasicMaterial map={paving} />
      </mesh>
      <primitive object={poolMesh} />
      <Blocks items={trim} />
      <Blocks items={greenery} shape="leaves" />
      <Blocks items={boughs} shape="fir" />
      <Blocks items={lights} shape="leaves" lit />
      <lineSegments geometry={wires} dispose={null}>
        <lineBasicMaterial color={iron} />
      </lineSegments>
      <mesh
        geometry={sprites}
        material={halos}
        frustumCulled={false}
        dispose={null}
      />
    </group>
  )
}
