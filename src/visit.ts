// Two friends step out, chat on the sidewalk and return in reverse order.
export const visitDuration = 14
const clamp = (n: number) => Math.min(1, Math.max(0, n))
function ease(n: number) {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}

export function doorAngle(seconds: number) {
  const t = Math.min(seconds, visitDuration - seconds)
  return 1.48 * ease(t / 0.6) * (1 - ease((t - 2.9) / 0.7))
}

export function visitPose(
  seconds: number,
  guest: { offset: number; stop: number },
) {
  const t = Math.min(seconds, visitDuration - seconds) - guest.offset
  const returning = seconds > visitDuration / 2
  const stride = Math.max(0, Math.min(3.7 - guest.stop, (t - 0.25) * 1.85))
  const corner = ease((stride - 2.65) / 1.35)
  const pause = ease((stride - 3.1 + guest.stop) / 0.6)
  const facing = guest.offset === 0 ? Math.PI / 2 : -Math.PI / 2
  const heading = (-Math.PI / 2) * corner + (returning ? Math.PI : 0)
  return {
    x: -Math.max(0, stride - 3.7),
    z: -0.85 + Math.min(3.7, stride),
    y: 0.2 - 0.14 * ease((stride - 1.77) / 0.38),
    yaw: heading + (facing - heading) * pause,
    swing: Math.sin((stride * Math.PI) / 0.47) * (1 - pause),
    visible: stride > 0,
  }
}
