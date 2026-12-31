// Fixed demo values keep this interaction independent of the live site.
export const gymHours = [
  { time: '3 PM', mac: 38, rac: 60 },
  { time: '4 PM', mac: 42, rac: 76 },
  { time: '5 PM', mac: 68, rac: 85 },
  { time: '6 PM', mac: 91, rac: 72 },
  { time: '7 PM', mac: 74, rac: 51 },
  { time: '8 PM', mac: 45, rac: 45 },
  { time: '9 PM', mac: 24, rac: 33 },
]

export function compareGyms({ mac, rac }: (typeof gymHours)[number]) {
  if (mac === rac) return 'Either gym works'
  return mac < rac ? 'I’d pick the MAC gym' : 'I’d pick the RAC gym'
}
