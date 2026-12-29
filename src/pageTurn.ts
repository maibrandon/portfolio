// All positions count leaves, including the title. Only one sheet moves at a
// time. A second tap queues another turn, while an opposite tap reverses it.
export type Turn = { page: number; hinge: number | null; goal: number }
export function resting(page: number): Turn {
  return { page, hinge: null, goal: page }
}
export function requestTurn(
  state: Turn,
  direction: number,
  step: number,
  total: number,
  instant: boolean,
): Turn {
  const { page, hinge, goal } = state
  const reversing =
    hinge !== null && (page === hinge ? direction > 0 : direction < 0)
  const next = (reversing ? page : goal) + direction * step
  if (next < 0 || next >= total) return state
  if (instant) return resting(next)
  if (hinge !== null && !reversing) return { ...state, goal: next }
  return { page: next, goal: next, hinge: Math.min(page, next) }
}
export function finishTurn(state: Turn, step: number): Turn {
  if (state.page === state.goal) return resting(state.page)
  const next = state.page + Math.sign(state.goal - state.page) * step
  return { ...state, hinge: Math.min(state.page, next), page: next }
}
