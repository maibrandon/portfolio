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
  { speaker: 'Barney', text: 'Suit up!', duration: 2400 },
  {
    speaker: 'Ted',
    text: 'The door’s right there. Let’s go in!',
    duration: 4300,
  },
  { speaker: 'Barney', text: 'Ted, what is my one rule?', duration: 3200 },
  { speaker: 'Ted', text: 'New is always better?', duration: 2900 },
  { speaker: 'Barney', text: 'My other one rule.', duration: 3000 },
  {
    speaker: 'Ted',
    text: 'Tap the door. I’ll save you a seat!',
    duration: 4600,
  },
] as const
