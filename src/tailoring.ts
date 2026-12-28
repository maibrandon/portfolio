import { LatheGeometry, Vector2 } from 'three'
import { paint } from './parts'

export const suit = '#514f58'
export const navy = '#2b405e'

// A continuous fabric surface from hem to neckline. Keep vertical UVs
// proportional to height even around the tighter shoulder and hem curves.
const profile = [
  [0, 0.49],
  [0.29, 0.49],
  [0.33, 0.51],
  [0.335, 0.55],
  [0.315, 0.86],
  [0.34, 1.09],
  [0.33, 1.15],
  [0.29, 1.2],
  [0.17, 1.25],
  [0, 1.25],
]
export const coat = new LatheGeometry(
  profile.map(([r, y]) => new Vector2(r, y)),
  36,
)
const { position, uv } = coat.attributes
for (let i = 0; i < uv.count; i++) uv.setY(i, (position.getY(i) - 0.49) / 0.76)
coat.rotateY(Math.PI)
coat.scale(1, 1, 0.73)

export function fabric(
  color: string,
  draw: (
    c: CanvasRenderingContext2D,
    patch: (color: string, ...points: number[]) => void,
  ) => void,
) {
  return paint(1024, 384, (c) => {
    c.fillStyle = color
    c.fillRect(0, 0, 1024, 384)
    // x=0 follows the centre seam. Mirror the two sides around it.
    c.translate(512, 0)
    function patch(fill: string, ...points: number[]) {
      c.fillStyle = fill
      c.beginPath()
      for (let i = 0; i < points.length; i += 2)
        c.lineTo(points[i], points[i + 1])
      c.closePath()
      c.fill()
    }
    draw(c, patch)
  })
}

export const jacket = fabric(suit, (c, patch) => {
  patch('#33323c', -4, 215, 4, 215, 5, 360, 34, 384, -34, 384, -4, 360)
  patch('#fff7ed', -116, 0, 116, 0, 0, 259)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    patch('#36333e', 77, 17, 144, 68, 109, 85, 133, 103, 0, 279)
    patch('#77737d', 78, 11, 134, 62, 100, 81, 124, 96, 0, 264)
    patch('#cac5c3', 10, 54, 85, 6, 67, 100)
    patch('#ffffff', 5, 49, 84, 0, 61, 87)
    patch('#373540', 80, 283, 171, 271, 171, 286, 80, 298)
    c.restore()
  }
  patch('#fff9e9', 92, 152, 115, 133, 130, 144, 150, 132, 160, 149)
  patch('#35333e', 88, 152, 167, 146, 167, 157, 88, 163)
  c.scale(1.38, 1)
  patch('#152970', -19, 66, 19, 66, 42, 221, 0, 250, -42, 221)
  patch('#294597', -34, 40, 34, 40, 19, 78, -19, 78)
  for (const y of [125, 199]) {
    c.save()
    c.translate(0, y)
    c.scale(1.08, 1.6)
    function oval(x: number, dy: number, w: number, h: number, color: string) {
      c.fillStyle = color
      c.beginPath()
      c.ellipse(x, dy, w, h, 0, 0, Math.PI * 2)
      c.fill()
    }
    oval(-2, 3, 21, 12, '#ffdf12')
    patch('#ffdf12', -19, 9, -24, -6, -9, 4)
    oval(10, -10, 11, 11, '#ffe833')
    oval(21, -8, 6, 3, '#ff8210')
    oval(13, -12, 2, 2, '#24181b')
    oval(-6, 3, 10, 5, '#ffa90d')
    c.restore()
  }
})

export const pullover = fabric(navy, (c, patch) => {
  for (const y of [145, 211, 277]) {
    c.fillStyle = '#435875'
    c.fillRect(-512, y, 1024, 12)
    c.fillStyle = '#617590'
    c.fillRect(-512, y + 16, 1024, 3)
  }
  c.fillStyle = '#b5d2eb'
  c.fillRect(-512, 352, 1024, 32)
  c.fillStyle = '#1c304c'
  c.fillRect(-512, 322, 1024, 30)
  for (let x = -512; x < 512; x += 7) c.fillRect(x, 319, 3, 39)
  patch('#17293e', -135, 0, 135, 0, 0, 140)
  patch('#a9cce4', -118, 0, 118, 0, 0, 117)
  patch('#bd8359', -43, 0, 43, 0, 0, 70)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    patch('#7194b7', 12, 47, 89, 5, 78, 93)
    patch('#dbeef9', 10, 43, 74, 0, 104, 24, 75, 81)
    c.restore()
  }
})
