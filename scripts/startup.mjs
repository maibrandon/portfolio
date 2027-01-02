// Compare production builds with fresh browser contexts and alternating order.
// Uses the optional Chrome / playwright-core setup from DEVELOPMENT.md.
import { createRequire } from 'node:module'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright-core')

const runs = Number(process.env.RUNS ?? 10)
assert(Number.isInteger(runs) && runs > 0)
const folders = process.argv.slice(2)
if (!folders.length) folders.push('dist')
const builds = folders.map((folder) => {
  const assets = resolve(folder, 'assets')
  const gzip = readdirSync(assets)
    .filter((name) => name.endsWith('.js'))
    .reduce(
      (total, name) =>
        total + gzipSync(readFileSync(resolve(assets, name))).length,
      0,
    )
  return { folder, gzip, samples: [] }
})

function observe() {
  const proto = WebGL2RenderingContext.prototype
  const original = proto.drawElementsInstanced
  proto.drawElementsInstanced = function (...args) {
    if (!window.firstInstance && this.canvas.closest('.scene')) {
      window.firstInstance = performance.now()
      proto.drawElementsInstanced = original
    }
    return original.apply(this, args)
  }
}
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (let round = 0; round <= runs; round++) {
    for (const build of round % 2 ? [...builds].reverse() : builds) {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
        reducedMotion: 'reduce',
      })
      try {
        const errors = []
        page.on('pageerror', (err) => errors.push(err.message))
        await page.route('**/*', (route) => {
          const path = new URL(route.request().url()).pathname
          if (path !== '/' && !/^\/assets\/[\w.-]+$/.test(path))
            return route.abort()
          return route.fulfill({
            path: resolve(
              build.folder,
              path === '/' ? 'index.html' : path.slice(1),
            ),
          })
        })
        await page.addInitScript(observe)
        const cdp = await page.context().newCDPSession(page)
        await page.goto('http://localhost:5174/')
        if (await page.locator('#intro-world').count())
          await page.locator('#intro-world').click()
        await page.waitForFunction(
          () => window.firstInstance && !document.querySelector('#intro'),
          null,
          { timeout: 15000 },
        )
        await page.waitForSelector('.invitation')
        await cdp.send('HeapProfiler.collectGarbage')
        const { usedSize: heap, backingStorageSize: storage } = await cdp.send(
          'Runtime.getHeapUsage',
        )
        const draw = await page.evaluate(() => window.firstInstance)
        assert.deepEqual(errors, [])
        if (round) build.samples.push({ draw, heap, storage })
      } finally {
        await page.close()
      }
    }
  }
  for (const { folder, gzip, samples } of builds) {
    const percentile = (key, p) => {
      const values = samples.map((s) => s[key]).sort((a, b) => a - b)
      const position = (runs - 1) * p
      const low = values[Math.floor(position)]
      return Number(
        (low + (values[Math.ceil(position)] - low) * (position % 1)).toFixed(2),
      )
    }
    console.log({
      folder,
      runs,
      gzipJSBytes: gzip,
      firstInstancedDrawMs: {
        p50: percentile('draw', 0.5),
        p90: percentile('draw', 0.9),
      },
      medianHeapBytes: percentile('heap', 0.5),
      medianBackingStorageBytes: percentile('storage', 0.5),
    })
  }
} finally {
  await browser.close()
}
