import { experience, type Role } from './experience.ts'

// Each inner array is one paper page. Group shorter entries together.
export type BookPage = readonly ({ title: string; body: string } | Role)[]
type Section = { section: string; cover?: boolean; pages: readonly BookPage[] }
export type Person = Section & { name: string; x: number; z: number }
const placeholder: BookPage = [
  {
    title: 'Lorem ipsum',
    body: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  },
]

export const people: Person[] = [
  {
    name: 'Ted',
    section: 'About',
    x: -3.55,
    z: 2.25,
    pages: [placeholder],
  },
  {
    name: 'Marshall',
    section: 'Experience',
    x: 0,
    z: 0,
    cover: false,
    pages: experience,
  },
  {
    name: 'Barney',
    section: 'Projects',
    x: 3.68,
    z: 1.98,
    pages: [placeholder, placeholder, placeholder],
  },
  {
    name: 'Robin',
    section: 'Interests',
    x: 1.95,
    z: 0,
    pages: [placeholder],
  },
  {
    name: 'Lily',
    section: 'Leadership',
    x: -1.95,
    z: 0,
    pages: [placeholder],
  },
]
export const contact: Section = {
  section: 'Contact',
  pages: [placeholder],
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
