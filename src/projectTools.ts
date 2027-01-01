export const segments = [
  20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
]

// Board coordinates share the SVG's origin and ring radii.
export function scoreDart(x: number, y: number) {
  const radius = Math.hypot(x, y)
  if (radius > 90) return 0
  if (radius <= 5) return 50
  if (radius <= 11) return 25
  const angle = (Math.atan2(x, -y) * 10) / Math.PI
  const base = segments[(Math.round(angle) + 20) % 20]
  return base * (radius >= 81 ? 2 : radius >= 47 && radius <= 56 ? 3 : 1)
}

export function targetMinutes(time: string, cycles: number, wake: boolean) {
  const [hours, minutes] = time.split(':').map(Number)
  return (
    (hours * 60 + minutes + (wake ? -1 : 1) * (cycles * 90 + 15) + 1440) % 1440
  )
}
export function sleepTime(time: string, cycles: number, wake: boolean) {
  const target = targetMinutes(time, cycles, wake)
  return (
    (Math.floor(target / 60) % 12 || 12) +
    ':' +
    String(target % 60).padStart(2, '0') +
    (target < 720 ? ' AM' : ' PM')
  )
}
