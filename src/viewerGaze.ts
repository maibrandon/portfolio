// Convert the screen offset from the face into a small turn relative to
// the body. Let the neck relax as manual rotation turns the guest away.
export function viewerGaze(dx: number, dy: number, yaw: number, rest: number) {
  const facing = Math.max(0, Math.cos(yaw))
  // The viewer sits in the left margin, with much less room on that side.
  const target =
    0.64 * Math.tanh(dx * (dx < 0 ? 7 : 2.4)) -
    Math.atan2(Math.sin(yaw), Math.cos(yaw))
  return {
    x: 0.28 * Math.tanh(dy * 3) * facing,
    y: rest + (Math.max(-0.78, Math.min(0.78, target)) - rest) * facing,
  }
}
