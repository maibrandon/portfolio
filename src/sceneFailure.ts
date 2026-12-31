export class TextureContextError extends Error {}
export class SceneImportError extends Error {}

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
      return 'download'
    return 'module'
  }
  if (error instanceof TextureContextError) return 'canvas'
  if (error instanceof Error && /creating webgl context/i.test(error.message))
    return 'webgl'
  return 'scene'
}
