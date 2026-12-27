// Lot origins are at pavement level, centered on the footprint. Front is +Z.
type Building = 'tea' | 'books'
type Lot = { x: number; z: number } & (
  { building: Building } | { url: string; scale: number }
)

export const lots: Lot[] = [
  { x: -13, z: 0, building: 'books' },
  // The interactive pub occupies (0, 0).
  { x: 13, z: 0, building: 'tea' },
]
export const streetLamp = [-3.25, 0.05, 7.16] as const
