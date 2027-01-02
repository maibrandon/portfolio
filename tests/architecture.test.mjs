import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'

// Architecture standards, enforced in CI via `npm test`.
// See "Architecture standards" in DEVELOPMENT.md before changing these.

const srcFiles = readdirSync('src').filter((f) => /\.(ts|tsx|css)$/.test(f))
const read = (f) => readFileSync(`src/${f}`, 'utf8')
const codeFiles = srcFiles.filter((f) => /\.(ts|tsx)$/.test(f))

function localImports(file) {
  const deps = []
  for (const match of read(file).matchAll(
    /(?:from\s+|import\s*\(?\s*)'\.\/([\w.-]+)'/g,
  )) {
    const name = match[1]
    for (const candidate of [name, `${name}.ts`, `${name}.tsx`])
      if (srcFiles.includes(candidate)) deps.push(candidate)
  }
  return deps
}
const graph = new Map(codeFiles.map((f) => [f, localImports(f)]))

test('no import cycles in src', () => {
  const state = new Map()
  const visit = (file, path) => {
    state.set(file, 'open')
    for (const dep of graph.get(file) ?? []) {
      if (!graph.has(dep)) continue
      assert.notEqual(
        state.get(dep),
        'open',
        `import cycle: ${[...path, file, dep].join(' -> ')}`,
      )
      if (!state.has(dep)) visit(dep, [...path, file])
    }
    state.set(file, 'done')
  }
  for (const file of codeFiles) if (!state.has(file)) visit(file, [])
})

test('every src module is reachable from an entry point', () => {
  const reachable = new Set(['main.tsx'])
  const queue = ['main.tsx']
  while (queue.length) {
    const file = queue.pop()
    for (const dep of graph.get(file) ?? [])
      if (!reachable.has(dep)) {
        reachable.add(dep)
        queue.push(dep)
      }
  }
  // Type declarations and test-only modules are entries of their own.
  const testImports = new Set(
    readdirSync('tests').flatMap((f) =>
      [...readFileSync(`tests/${f}`, 'utf8').matchAll(/src\/([\w.-]+)/g)].map(
        (m) => m[1],
      ),
    ),
  )
  for (const file of codeFiles)
    assert.ok(
      reachable.has(file) ||
        file.endsWith('.d.ts') ||
        testImports.has(file),
      `${file} is not reachable from main.tsx, a dynamic import, or a test`,
    )
})

// A stylesheet is imported by the component(s) that render its classes —
// never as a side effect of an unrelated component. Adding a stylesheet
// means declaring its owner here and in DEVELOPMENT.md.
const cssOwners = {
  'style.css': ['main.tsx'],
  'quick.css': ['main.tsx'],
  'editorial.css': ['main.tsx'],
  'playbook.css': ['Playbook.tsx'],
  'projectTools.css': ['Darts.tsx', 'ProjectDemo.tsx'],
  'gymComparison.css': ['GymComparison.tsx'],
  'maiSleep.css': ['MaiSleep.tsx'],
  'specter.css': ['Specter.tsx'],
  'pubPreview.css': ['PubPreview.tsx'],
  'intro.css': [], // linked from index.html for the pre-bundle intro
}

test('every stylesheet has exactly its declared owner(s)', () => {
  for (const css of srcFiles.filter((f) => f.endsWith('.css'))) {
    assert.ok(css in cssOwners, `${css} has no declared owner`)
    const importers = codeFiles.filter((f) =>
      read(f).includes(`'./${css}'`),
    )
    assert.deepEqual(
      importers.sort(),
      [...cssOwners[css]].sort(),
      `${css} must be imported only by ${cssOwners[css].join(', ') || 'index.html'}`,
    )
  }
  assert.ok(
    readFileSync('index.html', 'utf8').includes('/src/intro.css'),
    'intro.css must stay linked from index.html',
  )
})

// Data and pure-logic modules: no React, Three.js, GSAP, or DOM. They are
// unit-tested directly and shared by both modes.
const pureModules = [
  'stories.ts',
  'experience.ts',
  'world.ts',
  'districtPlan.ts',
  'roomPlan.ts',
  'stroll.ts',
  'dialogue.ts',
  'projectTools.ts',
  'activeSection.ts',
  'worldRoute.ts',
  'edition.ts',
  'readingPosition.ts',
  'pageTurn.ts',
  'rolePages.ts',
  'projectPages.ts',
]

test('pure data/logic modules stay framework-free', () => {
  for (const file of pureModules) {
    const text = read(file)
    assert.doesNotMatch(
      text,
      /from '(react|react-dom|three|gsap|@react-three\/[^']+)'/,
      `${file} must not import a framework`,
    )
    assert.doesNotMatch(
      text,
      /\b(document|window|localStorage)\./,
      `${file} must not touch the DOM`,
    )
  }
})

// Simplified Mode must render without the 3D scene: nothing on its import
// path may pull in Three.js, GSAP, or scene components.
const quickPath = [
  'QuickView.tsx',
  'ProjectDemo.tsx',
  'ProjectRow.tsx',
  'CopyEmail.tsx',
  'MaiSleep.tsx',
  'Specter.tsx',
  'GymComparison.tsx',
  'PubPreview.tsx',
]

test('Simplified Mode path stays scene-free', () => {
  for (const file of quickPath) {
    const text = read(file)
    assert.doesNotMatch(
      text,
      /from '(three|gsap|@react-three\/[^']+)'/,
      `${file} is on the Simplified path and must not import the scene stack`,
    )
    for (const dep of graph.get(file) ?? [])
      assert.ok(
        !/^(Stage|Street|Interior|District|PubRoom|PubLife|Exterior)\.tsx$/.test(
          dep,
        ),
        `${file} must not import scene component ${dep}`,
      )
  }
})

// New files stay reviewable. Existing large files are capped at their
// current size: they may shrink, never grow. Lower a cap when you split.
const sizeCaps = {
  'playbook.css': 839,
  'PubRoom.tsx': 779,
  'Playbook.tsx': 601,
}
const defaultCap = 600

test('file sizes stay within budget', () => {
  for (const file of srcFiles) {
    const lines = read(file).split('\n').length - 1
    const cap = sizeCaps[file] ?? defaultCap
    assert.ok(
      lines <= cap,
      `${file} is ${lines} lines (cap ${cap}); split it instead of growing it`,
    )
  }
})
