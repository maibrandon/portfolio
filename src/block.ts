// Lot origins are at pavement level, centered on the footprint. Front is +Z.
type Building = 'tea' | 'books' | 'lofts' | 'hotel' | 'bakery'
type Lot = { x: number; z: number } & (
  { building: Building } | { url: string; scale: number }
)

export const lots: Lot[] = [
  { x: -13, z: -14.5, building: 'lofts' },
  { x: 0, z: -14.5, building: 'hotel' },
  { x: 13, z: -14.5, building: 'bakery' },
  { x: -13, z: 0, building: 'books' },
  // The interactive pub occupies (0, 0).
  { x: 13, z: 0, building: 'tea' },
]
export const streetLamp = [-3.25, 0.05, 7.16] as const
