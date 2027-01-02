// Keep the review variant shareable across both modes and browser history.
export const poster =
  new URLSearchParams(location.search).get('layout') === 'poster'
export function editionUrl(path: string) {
  return poster ? path.replace(/^[^#]+/, '$&?layout=poster') : path
}
