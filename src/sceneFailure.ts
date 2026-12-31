export class TextureContextError extends Error {}
export class SceneImportError extends Error {
  readonly status?: number
  constructor(cause: unknown) {
    super('Scene module failed to load', { cause })
    // Use only the exact failed resource. Browsers that omit the URL or
    // response status keep the generic reference without another request.
    const url =
      cause instanceof Error && cause.message.match(/https?:\/\/[^\s]+/)?.[0]
    if (!url) return
    const entry = performance.getEntriesByName?.(url, 'resource').at(-1) as
      PerformanceResourceTiming | undefined
    if (entry && entry.responseStatus >= 400) this.status = entry.responseStatus
  }
}

export function sceneFailure(error: unknown) {
  if (error instanceof SceneImportError) {
    const cause = error.cause
    if (cause instanceof TextureContextError) return 'canvas'
    // Dynamic import also rejects when a downloaded module throws during
    // evaluation. Only identify a download failure for known browser messages.
    if (
      cause instanceof Error &&
      /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|unable to preload css/i.test(
        cause.message,
      )
    )
      return error.status ? 'download-' + error.status : 'download'
    return 'module'
  }
  if (error instanceof TextureContextError) return 'canvas'
  if (error instanceof Error && /creating webgl context/i.test(error.message))
    return 'webgl'
  return 'scene'
}
