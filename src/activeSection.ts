// Which Simplified Mode section the navigation should mark active.
// The last section may be shorter than the viewport, so its heading can
// never cross the reading edge; reaching the bottom activates it instead.
export function activeSection(
  sections: readonly { id: string; offsetTop: number }[],
  scrollTop: number,
  clientHeight: number,
  scrollHeight: number,
) {
  if (!sections.length) return ''
  if (scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 1)
    return sections[sections.length - 1].id
  const edge = scrollTop === 0 ? 0 : scrollTop + clientHeight * 0.23
  return sections.filter((el) => el.offsetTop <= edge).at(-1)?.id ?? ''
}
