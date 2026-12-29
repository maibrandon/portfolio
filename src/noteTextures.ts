import { paint } from './parts'
export const notes = [false, true].map((pair) =>
  paint(96, 96, (c) => {
    c.fillStyle = '#fff'
    for (const x of pair ? [33, 79] : [47]) {
      const y = x === 79 ? 65 : 75
      c.beginPath()
      c.ellipse(x - 11, y, 17, 12, -0.4, 0, Math.PI * 2)
      c.fill()
      c.fillRect(x - 5, y - 57, 8, 57)
    }
    c.beginPath()
    if (pair) {
      c.moveTo(28, 18)
      c.lineTo(82, 8)
      c.lineTo(82, 22)
      c.lineTo(28, 32)
    } else {
      c.moveTo(50, 18)
      c.bezierCurveTo(56, 33, 88, 28, 70, 61)
      c.quadraticCurveTo(71, 42, 47, 40)
    }
    c.fill()
  }),
)
