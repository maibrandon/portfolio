import test from 'node:test'
import assert from 'node:assert/strict'
import { activeSection } from '../src/activeSection.ts'

const sections = [
  { id: 'experience', offsetTop: 800 },
  { id: 'interests', offsetTop: 3200 },
  { id: 'about', offsetTop: 4200 },
]

test('reading edge selects the section in view', () => {
  assert.equal(activeSection(sections, 0, 900, 5000), '')
  assert.equal(activeSection(sections, 700, 900, 5000), 'experience')
  assert.equal(activeSection(sections, 3100, 900, 5000), 'interests')
})

test('bottom of page activates the last section even if its heading never crosses the edge', () => {
  // Tall viewport: max scroll leaves the About heading below the 23% edge.
  assert.equal(activeSection(sections, 3600, 1400, 5000), 'about')
  assert.equal(activeSection(sections, 4099, 900, 5000), 'about')
})

test('a page that fits without scrolling does not activate the last section', () => {
  assert.equal(activeSection(sections, 0, 5000, 5000), '')
  assert.equal(activeSection([], 100, 900, 1000), '')
})
