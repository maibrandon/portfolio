const setup = 'You watch, Ted, tonight is going to be legen—'
export const dialogue = [
  { speaker: 'Barney', text: setup, duration: 2150 },
  { speaker: 'Barney', text: setup, duration: 360, pause: true },
  { speaker: 'Barney', text: setup + 'dary!', duration: 2100 },
  {
    speaker: 'Ted',
    text: "Barney can we just go inside Brandon's Pub now?",
    duration: 5100,
  },
] as const
