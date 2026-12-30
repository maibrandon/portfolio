// The intro uses hand-drawn lowercase letters on a 37-unit baseline.
// Keep the same curves with a little extra tracking for small labels.
const glyphs: Record<string, [number, string]> = {
  a: [18, 'M1 13Q18 6 18 19V35C-6 44 -8 20 18 21'],
  b: [20, 'M0 0V35C9 40 20 36 20 24S10 8 0 14'],
  c: [17, 'M17 13C-5 2 -5 46 17 35'],
  d: [20, 'M20 0V35C11 40 0 36 0 24S10 8 20 14'],
  e: [20, 'M19 35C-7 46 -4 10 10 11Q20 11 20 23L0 26'],
  h: [18, 'M0 0V37M0 14Q18 5 18 19V37'],
  i: [1, 'M0 11V37M0 3v1'],
  j: [6, 'M6 11V40Q6 48 0 48M6 3v1'],
  l: [4, 'M0 0V32Q0 37 4 37'],
  m: [34, 'M0 37V13Q17 6 17 19V37M17 14Q34 5 34 19V37'],
  n: [18, 'M0 37V13Q18 6 18 19V37'],
  o: [20, 'M0 24a10 13 0 1 0 20 0a10 13 0 1 0 -20 0'],
  p: [20, 'M0 48V13C11 8 20 12 20 24S11 40 0 35'],
  r: [11, 'M0 37V13Q4 10 11 11'],
  s: [16, 'M15 13C1 6 -4 20 8 23S15 42 0 35'],
  t: [12, 'M4 3V31Q4 39 12 36M0 11H12'],
  u: [18, 'M0 11V29Q0 42 18 35V11'],
  x: [18, 'M0 11L18 37M18 11L0 37'],
}

export function SectionLettering({ section }: { section: string }) {
  let width = 0
  const paths = []
  for (const letter of section.toLowerCase()) {
    if (!glyphs[letter]) return <>{section}</>
    const [advance, d] = glyphs[letter]
    paths.push(
      <path key={width} transform={`translate(${width + 3} 3)`} d={d} />,
    )
    width += advance + 8
  }
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${width} 54`}
      fill="none"
      stroke="currentColor"
      strokeWidth="4.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths}
    </svg>
  )
}
