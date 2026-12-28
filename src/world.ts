// Each inner array is one paper page. Group shorter entries together.
export type BookPage = readonly { title: string; body: string }[]
type Section = { section: string; pages: readonly BookPage[] }
export type Person = Section & { name: string; x: number; z: number }
export const people: Person[] = [
  {
    name: 'Ted',
    section: 'About',
    x: -3.55,
    z: 2.25,
    pages: [
      [
        {
          title: 'Brandon Mai',
          body: 'I’m Brandon Mai. I work with React and TypeScript, and I’m learning how to build miniature worlds for the web.',
        },
      ],
    ],
  },
  {
    name: 'Marshall',
    section: 'Experience',
    x: 0,
    z: 0,
    pages: [
      [
        {
          title: 'Work & résumé',
          body: 'Work history and a downloadable résumé will go here.',
        },
      ],
    ],
  },
  {
    name: 'Barney',
    section: 'Projects',
    x: 3.68,
    z: 1.98,
    pages: [
      [
        {
          title: 'Brandon’s Pub',
          body: 'I built this interactive portfolio as a miniature Toronto neighbourhood. Follow the streetcar down Dundas, step into the pub and meet the five friends around the table.',
        },
      ],
      [
        {
          title: 'Building the block',
          body: 'The brickwork, shop windows and tiny streetcars are built from reusable shapes in Three.js. A shared map places the buildings, lights and paths on the block.',
        },
      ],
      [
        {
          title: 'Inside the pub',
          body: 'Each friend opens a different book. The same React components handle page turns whether you arrive through the menu or by tapping a character.',
        },
      ],
    ],
  },
  {
    name: 'Robin',
    section: 'Interests',
    x: 1.95,
    z: 0,
    pages: [
      [
        {
          title: 'Off the clock',
          body: 'Badminton, Japanese food, bubble tea and League of Legends are a few of my interests.',
        },
      ],
    ],
  },
  {
    name: 'Lily',
    section: 'Leadership',
    x: -1.95,
    z: 0,
    pages: [
      [
        {
          title: 'Community',
          body: 'Community work and leadership stories will go here.',
        },
      ],
    ],
  },
]
export const contact: Section = {
  section: 'Contact',
  pages: [
    [
      {
        title: 'Get in touch',
        body: 'Contact details will be added before launch.',
      },
    ],
  ],
}
// The opening composition sits between the entrance and the full overview.
export const openingProgress = 0.56
export const boothProgress = 0.566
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
}
export type SceneName = 'street' | 'booth'
export const props: {
  scene: SceneName
  url: string
  position: [number, number, number]
  scale: number
  section?: string
}[] = []
