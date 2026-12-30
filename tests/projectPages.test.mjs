import assert from 'node:assert/strict'
import test from 'node:test'
import { projectPages } from '../src/projectPages.ts'
import { projects } from '../src/stories.ts'

test('projects share space without leaving an empty right page', () => {
  const stories = projects.flat()
  for (const [height, counts] of [
    [500, [2, 2, 1]],
    [400, [1, 2, 2]],
    [300, [1, 1, 1, 1, 1]],
  ]) {
    const pages = projectPages(stories, [250, 180, 180, 120, 100], height, 20, 80)
    assert.deepEqual(pages.map((page) => page.length), counts)
    assert.deepEqual(pages.flat(), stories)
  }
})
