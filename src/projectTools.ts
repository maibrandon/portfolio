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

// Match Mai Sleep's 14-minute onset and 90-minute cycles, including DST changes.
export function sleepOptions(start: Date, wakeAt: boolean) {
  const cycles = wakeAt ? [6, 5, 4, 3] : [6, 5, 4, 3, 2, 1]
  return cycles.map((count) => ({
    count,
    time: new Date(
      start.getTime() + (wakeAt ? -1 : 1) * (count * 90 + 14) * 60000,
    ),
    quality:
      count >= 5
        ? 'Best'
        : count === 4
          ? 'Good'
          : count === 3
            ? 'Okay'
            : 'Short',
  }))
}
