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
  return pages
}
