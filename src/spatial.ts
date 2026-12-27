export type Block = [number, number, number, number, number, number, string]

// Group nearby instance origins. Three computes each batch's bounds from
// the complete geometry, so long shapes crossing a cell edge stay visible.
export function groupBlocks(items: Block[], size: number) {
  const cells = new Map<string, Block[]>()
  for (const item of items) {
    const key = Math.round(item[0] / size) + ',' + Math.round(item[2] / size)
    const cell = cells.get(key)
    if (cell) cell.push(item)
    else cells.set(key, [item])
  }
  return cells
}
