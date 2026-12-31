// Illustrative percentages for one afternoon in Toronto, never live readings.
export const snapshotHour = 16
export const gymHours = [
  { hour: 15, mac: 38, rac: null },
  { hour: 16, mac: 42, rac: 76 },
  { hour: 17, mac: 68, rac: 85 },
  { hour: 18, mac: 91, rac: 72 },
  { hour: 19, mac: 74, rac: 51 },
  { hour: 20, mac: 45, rac: 45 },
  { hour: 21, mac: 24, rac: 33 },
]

export function compareGyms({ hour, mac, rac }: (typeof gymHours)[number]) {
  const estimate = hour > snapshotHour
  const pick =
    mac === null || rac === null
      ? 'Missing a reading'
      : mac === rac
        ? 'Either gym works'
        : mac < rac
          ? 'I’d go to the MAC'
          : 'I’d go to the RAC'
  return { pick, estimate, time: `${hour - 12} PM` }
}
