import { Color, Matrix4 } from 'three'

// Build only. Store local transforms so the street can place the finished shop.
function batch() {
  const matrices: number[] = []
  const colors: number[] = []
  function add(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    parent?: Matrix4,
  ) {
    const matrix = new Matrix4().makeScale(w, h, d).setPosition(x, y, z)
    if (parent) matrix.premultiply(parent)
    matrices.push(...matrix.elements)
    colors.push(...new Color(color).toArray())
  }
  return { matrices, colors, add }
}

export function buildMaiTea() {
  const cube = batch(),
    sphere = batch(),
    tube = batch()
  const box = cube.add
  const trim = '#bb925e',
    cream = '#ebd5ad',
    rose = '#de94a4'
  function cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c: string,
  ) {
    tube.add(x, y, z, r, h, r, c)
  }
  // Shell, columns and fascia
  box(0, 2.98, -1.59, 11.8, 5.96, 3.8, cream)
  box(0, 0.05, 1.92, 11.8, 0.14, 3.45, cream)
  box(0, 5.96, 0, 12.1, 0.24, 7.4, trim)
  box(0, 6.12, 0, 11.7, 0.13, 7, '#57493d')
  box(0, 4.94, 2, 11.8, 2.09, 3.35, cream)
  for (const side of [-1, 1]) {
    const x = side * 5.58
    box(x, 2, 2, 0.64, 4, 3.45, cream)
    for (let j = -2; j <= 2; j++)
      box(x + j * 0.115, 2, 3.76, 0.05, 4, 0.13, trim)
    for (let j = -3; j < 3; j++)
      box(x + side * 0.34, 3, j, 0.06, 5.8, 0.043, trim)
  }
  for (let i = -4; i <= 4; i++)
    box(i * 1.29, 5, 3.7, 1.265, 1.77, 0.15, '#c4a471')
  box(0, 4.02, 3.82, 11.88, 0.18, 0.38, trim)
  // Counter, shelves and drinks
  box(0, 0.68, 1.72, 8.6, 1.25, 1.05, '#fff1d8')
  for (let i = 0; i < 7; i++)
    box(i * 1.18 - 3.54, 0.76, 2.26, 0.032, 1, 0.04, trim)
  for (const x of [-4, 4]) {
    for (const y of [1.92, 2.68]) {
      box(x, y, 0.63, 2.14, 0.075, 0.56, trim)
      for (let k = 0; k < 5; k++)
        cyl(
          x + (k - 2) * 0.39,
          y + 0.25,
          0.63,
          0.15,
          0.41,
          k % 2 ? rose : cream,
        )
    }
  }
  for (let i = 0; i < 4; i++) {
    const x = i * 0.45 - 1
    cyl(x, 1.65, 1.95, 0.15, 0.43, i % 2 ? rose : cream)
    cyl(x, 1.88, 1.95, 0.175, 0.055, '#fff9e6')
    cyl(x + 0.04, 2, 1.95, 0.018, 0.21, trim)
  }
  for (const x of [-3.8, 0, 3.8]) cyl(x, 3.73, 2.35, 0.023, 0.42, trim)
  for (const x of [-5.18, -2.96, -0.34, 2.45, 5.18])
    box(x, 2, 3.53, 0.09, 3.88, 0.13, trim)
  box(1.11, 0.4, 3.53, 8.12, 0.65, 0.2, rose)
  box(-3.3, 1.65, 3.63, 0.075, 1.24, 0.12, trim)
  // Keep each bloom tilted with its stem.
  for (const x of [-1.8, 4]) {
    for (let i = 0; i < 9; i++) {
      const stem = new Matrix4()
        .makeRotationZ(Math.sin(i * 4) * 0.7)
        .setPosition(x + (i - 4) * 0.208, 0.72, 4.14 + Math.sin(i) * 0.11)
      sphere.add(0, 0, 0, 0.21, 0.3, 0.22, i % 2 ? '#416548' : '#5f834a', stem)
      sphere.add(
        0,
        0.24,
        0,
        0.115,
        0.115,
        0.115,
        i % 3 ? rose : '#fff5de',
        stem,
      )
    }
  }
  const buffers = ({ matrices, colors }: ReturnType<typeof batch>) => ({
    matrices,
    colors,
  })
  return { cube: buffers(cube), tube: buffers(tube), sphere: buffers(sphere) }
}
