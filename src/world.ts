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
// The opening composition sits between the entrance and the full overview.
export const openingProgress = 0.56
export const boothProgress = 0.36
export const views = {
  Opening: {
    eye: [5.6, 12.42, 22.68],
    target: [0, 2.94, 2.44],
    width: 15.3,
    height: 13.72,
  },
  Home: {
    eye: [0, 6.58, 23.5],
    target: [0, 2.06, 3.5],
    width: 9.15,
    height: 8.52,
  },
  Overview: {
    eye: [10, 29, 18.2],
    target: [0, 3, -1],
    width: 53,
    height: 47,
  },
  Booth: { eye: [-3, 10, 22], target: [0, 2, 1.1], width: 10, height: 7.6 },
  Room: { eye: [-5, 19, 27], target: [-1, 1.7, -6], width: 48, height: 26 },
}
export type SceneName = 'street' | 'booth'
export const props: {
  scene: SceneName
  url: string
  position: [number, number, number]
  scale: number
  section?: string
}[] = []
