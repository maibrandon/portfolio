import { Color } from 'three'
import type { Block } from './spatial.ts'

// One shared lookup table per axis keeps repeated dimensions and colours
// out of individual buildings. Indices are stored low byte first by column.
export type PackedBlocks = { count: number; indices: string }

export function blockEncoder() {
  const tables = Array.from(
    { length: 7 },
    () => new Map<string | number, number>(),
  )
  function encode(items: Block[]): PackedBlocks {
    let bytes = ''
    tables.forEach((table, axis) => {
      const indices = items.map((item) => {
        const value = item[axis]
        if (!table.has(value)) table.set(value, table.size)
        return table.get(value)!
      })
      if (table.size > 65536)
        throw new Error('Exterior palette exceeds 16-bit indices')
      for (const index of indices) bytes += String.fromCharCode(index & 255)
      for (const index of indices) bytes += String.fromCharCode(index >> 8)
    })
    return { count: items.length, indices: btoa(bytes) }
  }
  function palette() {
    return tables.map((table) =>
      [...table.keys()].flatMap((value) =>
        typeof value === 'string' ? new Color(value).toArray() : [value],
      ),
    )
  }
  return { encode, palette }
}

export function decodeBlocks(
  { count, indices }: PackedBlocks,
  palette: number[][],
  matrices: Float32Array = new Float32Array(count * 16),
) {
  const colors = new Float32Array(count * 3)
  const bytes = atob(indices)
  palette.forEach((table, axis) => {
    const start = axis * count * 2
    const offset = axis < 3 ? 12 + axis : (axis - 3) * 5
    for (let i = 0; i < count; i++) {
      const index =
        bytes.charCodeAt(start + i) + bytes.charCodeAt(start + i + count) * 256
      if (axis === 6) {
        for (let j = 0; j < 3; j++) colors[i * 3 + j] = table[index * 3 + j]
        matrices[i * 16 + 15] = 1
      } else matrices[i * 16 + offset] = table[index]
    }
  })
  return { matrices, colors }
}
