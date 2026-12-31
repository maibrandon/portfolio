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

// Small sets cost more draws than they save. Use identical culling cells
// for the build-time models and the remaining procedural scenery.
export function blockBatches(items: Block[]) {
  if (!items.length) return []
  return items.length > 500 ? [...groupBlocks(items, 20).values()] : [items]
}
