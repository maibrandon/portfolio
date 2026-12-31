// Offsets include the start and end of the scrollable document, with
// section and article boundaries in the same order before and after reflow.
export function readingPosition(
  before: readonly number[],
  after: readonly number[],
  position: number,
) {
  let i = 0
  // scrollTop can be fractional while offsetTop rounds to CSS pixels.
  while (i < before.length - 2 && before[i + 1] <= position + 0.5) i++
  const distance = Math.max(0, position - before[i])
  const fraction = Math.min(1, distance / Math.max(1, before[i + 1] - before[i]))
  return after[i] + fraction * (after[i + 1] - after[i])
}
