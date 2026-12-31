export function SceneArrow({ forward = false }: { forward?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="16"
      viewBox="0 0 17 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={forward ? 'M11 3l5 5-5 5M16 8H1' : 'M6 3 1 8l5 5M1 8h15'} />
    </svg>
  )
}
