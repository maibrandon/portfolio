import {
  CatmullRomCurve3,
  LatheGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  BackSide,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { box, row } from './parts'

function pipe(radius: number, ...points: number[][]) {
  const curve = new CatmullRomCurve3(
    points.map(([x, y, z]) => new Vector3(x, y, z)),
  )
  return new TubeGeometry(curve, points.length * 5, radius, 8)
}

// The coil, tuning slides, and bell share a single enamel finish.
function makeHorn() {
  const pieces = [
    new TorusGeometry(0.61, 0.056, 10, 64).translate(-0.29, 0, 0),
    pipe(0.048, [-0.88, 0.15, 0], [-0.94, 0.28, 0], [-1.02, 0.41, 0]),
    new LatheGeometry(
      [new Vector2(0.04, 0), new Vector2(0.046, 0.05), new Vector2(0.1, 0.11)],
      16,
    )
      .rotateZ(0.57)
      .translate(-1.02, 0.41, 0),
    pipe(
      0.067,
      [-0.5, -0.575, 0],
      [-0.27, -0.61, 0],
      [0.12, -0.55, 0.05],
      [0.43, -0.28, 0.12],
    ),
    pipe(
      0.032,
      [-0.67, -0.19, 0.08],
      [-0.82, 0.08, 0.08],
      [-0.63, 0.28, 0.08],
      [-0.04, 0.28, 0.08],
      [0.12, 0.09, 0.08],
      [-0.04, -0.05, 0.08],
      [-0.57, -0.05, 0.08],
      [-0.7, -0.28, 0.08],
      [-0.51, -0.42, 0.08],
      [0.07, -0.42, 0.08],
      [0.19, -0.23, 0.08],
    ),
  ]
  for (const x of [-0.49, -0.31, -0.13]) {
    pieces.push(
      pipe(0.043, [x, -0.36, 0.16], [x, 0.32, 0.16]),
      pipe(0.028, [x, 0.32, 0.16], [x, 0.42, 0.16]),
      pipe(0.041, [x - 0.06, 0.43, 0.16], [x + 0.06, 0.43, 0.16]),
    )
  }
  // Tip the valve cluster across the coil as on the wall-mounted horn.
  for (const part of pieces.slice(4)) {
    part.translate(0.29, 0, 0).rotateZ(-0.68).translate(-0.29, 0, 0)
  }
  const rim = [
    [0.066, 0],
    [0.078, 0.14],
    [0.105, 0.29],
    [0.153, 0.43],
    [0.22, 0.56],
    [0.31, 0.67],
    [0.42, 0.76],
    [0.51, 0.8],
    [0.52, 0.82],
    [0.5, 0.84],
  ]
  const bell = new LatheGeometry(
    rim.map(([r, y]) => new Vector2(r, y)),
    36,
  )
  const lip = new TorusGeometry(0.51, 0.018, 8, 36)
    .rotateX(Math.PI / 2)
    .translate(0, 0.82, 0)
  for (const part of [bell, lip])
    pieces.push(part.rotateZ(-0.72).rotateY(-0.44).translate(0.41, -0.3, 0.12))
  return { body: mergeGeometries(pieces), bell }
}
const horn = makeHorn()

export function BlueHorn() {
  return (
    <>
      <group rotation-z={Math.PI / 4}>
        {row(4, (i) => (
          <group rotation-z={(i * Math.PI) / 2}>
            {box(0, 1.12, 0.055, 2.39, 0.15, 0.115, '#351b13')}
            {box(0, 1.12, 0.117, 2.28, 0.039, 0.015, '#d29349')}
            {box(0, 1.043, 0.106, 2.11, 0.024, 0.022, '#966135')}
          </group>
        ))}
      </group>
      <group position={[0, 0, 0.33]} rotation-z={0.04} scale={0.84}>
        <mesh geometry={horn.body}>
          <meshStandardMaterial
            color="#194df8"
            emissive="#06165a"
            roughness={0.3}
            metalness={0.13}
          />
        </mesh>
        <mesh geometry={horn.bell}>
          <meshStandardMaterial
            color="#0d2175"
            emissive="#040d37"
            side={BackSide}
            roughness={0.65}
          />
        </mesh>
      </group>
    </>
  )
}
