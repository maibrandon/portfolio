import type { Story } from './stories.ts'

export function projectPages(
  projects: Story[],
  heights: number[],
  available: number,
  gap: number,
  ending: number,
) {
  const pages: Story[][] = []
  let used = 0
  for (const [i, project] of projects.entries()) {
    const page = pages.at(-1)
    const reserve = i === projects.length - 1 ? ending : 0
    if (page && used + gap + heights[i] + reserve <= available) {
      page.push(project)
      used += gap + heights[i]
    } else {
      pages.push([project])
      used = heights[i]
    }
  }
  // Unpack the last grouped page if the final right page would be empty.
  if (pages.length % 2 === 0) {
    let i = pages.length - 1
    while (i >= 0 && pages[i].length === 1) i--
    if (i >= 0) pages.splice(i + 1, 0, pages[i].splice(-1))
  }
  return pages
}
