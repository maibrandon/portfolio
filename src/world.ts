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
    body: 'Brandon’s Pub is an interactive portfolio prototype. Its pub is built from reusable procedural shapes, with a shared map for characters and navigation.',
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
    eye: [0, 10.93, 22.25],
    target: [0, 2.46, 3.23],
    width: 10.26,
    height: 9.94,
  },
  Overview: {
    eye: [10, 13, 21],
    target: [0, 3, 1.8],
    width: 18.8,
    height: 17.5,
  },
  Booth: { eye: [4, 10, 21], target: [0, 2, 0], width: 13, height: 12 },
}
export type SceneName = 'street' | 'booth'
export const props: {
  scene: SceneName
  url: string
  position: [number, number, number]
  scale: number
  section?: string
}[] = []
