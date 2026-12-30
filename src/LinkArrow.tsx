// A fixed outline keeps the diagonal link mark independent of emoji fonts.
export function LinkArrow() {
  return (
    <svg
      className="link-arrow"
      aria-hidden="true"
      width="1em"
      height="1em"
      viewBox="0 0 20 20"
      fill="currentColor"
    >
      <path d="M2 17 13.4 5.6 10.6 3.8 18 2l-1.8 7.4-1.8-2.8L3 18Z" />
    </svg>
  )
}
