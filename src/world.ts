export const people = [
  {
    name: 'Ted',
    section: 'About',
    x: 0,
    z: 0,
    shirt: '#44898a',
    hair: '#382039',
    body: 'I’m Brandon Mai. I work with React and TypeScript, and I’m learning how to build miniature worlds for the web.',
  },
  {
    name: 'Marshall',
    section: 'Experience',
    x: -3.55,
    z: 2.25,
    shirt: '#987052',
    hair: '#794127',
    body: 'Work history and a downloadable résumé will go here.',
  },
  {
    name: 'Barney',
    section: 'Projects',
    x: 3.68,
    z: 1.98,
    shirt: '#435281',
    hair: '#e99a44',
    body: 'The Night Owl is an interactive portfolio prototype. Its pub is built from reusable procedural shapes, with a shared map for characters and navigation.',
  },
  {
    name: 'Robin',
    section: 'Interests',
    x: 1.95,
    z: 0,
    shirt: '#9a354c',
    hair: '#24192d',
    body: 'Badminton, Japanese food, bubble tea and League of Legends are a few of my interests.',
  },
  {
    name: 'Lily',
    section: 'Leadership',
    x: -1.95,
    z: 0,
    shirt: '#64804a',
    hair: '#a43822',
    body: 'Community work and leadership stories will go here.',
  },
]
export type Person = (typeof people)[number]
export const contact = {
  section: 'Contact',
  body: 'Contact details will be added before launch.',
}
export const views = {
  Home: {
    eye: [9, 11.7, 18],
    target: [0, 2.55, 0.7],
    width: 15.9,
    height: 15.5,
  },
  Booth: { eye: [4, 10, 21], target: [0, 2, 0], width: 13, height: 12 },
}
export const props: {
  url: string
  position: [number, number, number]
  scale: number
  section?: string
}[] = []
