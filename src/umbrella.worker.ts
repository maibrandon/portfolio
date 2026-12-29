import { renderRoll } from './canopy'

self.onmessage = ({ data }: MessageEvent<OffscreenCanvas>) => {
  renderRoll(data, false, (cb) => self.requestAnimationFrame(cb))
}
