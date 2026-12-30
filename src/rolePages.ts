import type { Role } from './experience.ts'

// Keep media-rich roles on a page of their own. Pack the other roles in
// chronological order, without ever shrinking the type to force a fit.
export function rolePages(
  roles: Role[],
  heights: number[],
  available: number,
  gap: number,
) {
  const pages: Role[][] = []
  let used = 0
  for (const [i, role] of roles.entries()) {
    const page = pages.at(-1)
    if (
      page &&
      !page[0].editions &&
      !role.editions &&
      used + gap + heights[i] <= available
    ) {
      page.push(role)
      used += gap + heights[i]
    } else {
      pages.push([role])
      used = heights[i]
    }
  }
  // The title occupies the first left page. Finish on a right page by
  // splitting a packed final group, or sharing the last two short roles
  // on a shallow spread where even individual roles already scroll.
  const last = pages.at(-1)
  if (last && pages.length % 2 === 0) {
    if (last.length > 1) pages.push(last.splice(-1))
    else if (
      pages.length >= 4 &&
      !pages.at(-2)?.[0].editions &&
      !last[0].editions
    ) {
      pages[pages.length - 2].push(...last)
      pages.pop()
    }
  }
  return pages
}
