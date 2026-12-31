export const introDuration = 3750

// A slow first frame leaves little runway. Keep it running in that case.
export function introTiming(elapsed: number, reducedMotion: boolean) {
  const delay = reducedMotion ? 0 : Math.max(0, introDuration - elapsed)
  return { delay, holdFor: delay > 400 ? delay - 180 : 0 }
}
