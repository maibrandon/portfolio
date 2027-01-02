// Optional local diagnostic. See DEVELOPMENT.md for setup and limitations.
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)('playwright-core')

const [mode = 'draws', ...folders] = process.argv.slice(2)
assert.ok(['draws', 'orbit'].includes(mode))
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const folder of folders.length ? folders : ['dist']) {
    for (const mobile of [true, false]) {
      const type = mobile ? 'phone' : 'desktop'
      const page = await browser.newPage({
        viewport: mobile
          ? { width: 390, height: 844 }
          : { width: 1440, height: 900 },
        deviceScaleFactor: mobile ? 3 : 2,
        isMobile: mobile,
        hasTouch: mobile,
        reducedMotion: mode === 'draws' ? 'reduce' : 'no-preference',
      })
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.route('**/*', (route) => {
        const path = new URL(route.request().url()).pathname
        if (path !== '/' && !/^\/assets\/[\w.-]+$/.test(path))
          return route.abort()
        return route.fulfill({
          path: resolve(folder, path === '/' ? 'index.html' : path.slice(1)),
        })
      })

      console.log(folder, type)
      if (mode === 'draws') await page.addInitScript(countDraws)
      const cdp = await page.context().newCDPSession(page)
      if (mode === 'orbit') {
        await cdp.send('Performance.enable')
        await cdp.send('Emulation.setCPUThrottlingRate', {
          rate: Number(process.env.CPU || 4),
        })
      }
      if (mode === 'orbit') {
        // Same browser context without the scene. OS scheduling may cap rAF.
        const baseline = await page.evaluate(async () => {
          const ticks = []
          for (let i = 0; i <= 90; i++)
            ticks.push(
              await new Promise((resolve) => requestAnimationFrame(resolve)),
            )
          return ticks
            .slice(1)
            .map((v, i) => v - ticks[i])
            .sort((a, b) => a - b)
        })
        console.log('Blank page rAF (ms)', {
          median: baseline[45],
          p95: baseline[85],
        })
      }
      await page.goto('http://localhost:5174/')
      await page.waitForSelector('.invitation')
      if (await page.locator('#intro-world').count())
        await page.locator('#intro-world').click()
      await page.waitForSelector('#intro', { state: 'detached' })
      console.log(
        'GPU',
        await page.evaluate(() => {
          const gl = document.querySelector('canvas').getContext('webgl2')
          const ext = gl.getExtension('WEBGL_debug_renderer_info')
          return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
        }),
      )
      if (mode === 'draws') await sampleScenes(page)
      else await orbit(page, cdp)
      assert.deepEqual(errors, [])
      await page.close()
    }
  }
} finally {
  await browser.close()
}

// Count submissions separately from timing runs so wrappers cannot skew timings.
function countDraws() {
  const proto = WebGL2RenderingContext.prototype
  let current,
    off = false
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (cb) =>
    raf((t) => {
      if (!current || current.t !== t)
        current = { t, main: 0, other: 0, tri: 0, inst: 0 }
      cb(t)
    })
  const bind = proto.bindFramebuffer
  proto.bindFramebuffer = function (target, f) {
    off = !!f
    return bind.apply(this, arguments)
  }
  for (const key of [
    'drawElements',
    'drawArrays',
    'drawArraysInstanced',
    'drawElementsInstanced',
  ]) {
    const fn = proto[key]
    proto[key] = function (...args) {
      if (current) {
        current[off ? 'other' : 'main']++
        if (args[0] === 4) {
          const count = args[key.includes('Elements') ? 1 : 2] / 3
          const n = key.endsWith('Instanced') ? args.at(-1) : 1
          current.tri += count * n
          if (n > 1) current.inst += count * n
        }
        window.last = current
      }
      return fn.apply(this, args)
    }
  }
}
async function sampleScenes(page) {
  async function snap(name) {
    await page.waitForTimeout(850)
    const frame = await page.evaluate(() => window.last)
    assert.ok(frame?.main > 0)
    console.log(name, frame)
  }
  await snap('opening')
  await page.mouse.move(180, 440)
  await page.mouse.wheel(0, -900)
  await snap('wide')
  await page.keyboard.press('Escape')
  await snap('front')
  await page
    .getByRole('button', { name: 'Skip to booth' })
    .evaluate((el) => el.click())
  await snap('booth')
}
async function orbit(page, cdp) {
  const metrics = async () =>
    Object.fromEntries(
      (await cdp.send('Performance.getMetrics')).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    )
  await page.waitForTimeout(1800)
  await page.mouse.move(180, 440)
  await page.mouse.wheel(0, -850)
  await page.waitForTimeout(500)
  await page.mouse.down()
  const a = await metrics()
  const result = await page.evaluate(async () => {
    const ticks = []
    const poses = new Set()
    const el = document.querySelector('canvas')
    for (let i = 0; i < 160; i++) {
      const t = await new Promise((r) => requestAnimationFrame(r))
      ticks.push(t)
      poses.add(document.querySelector('.door-aura').style.transform)
      el.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId: 1,
          isPrimary: true,
          pointerType: 'mouse',
          buttons: 1,
          clientX: 180 + innerWidth * 0.85 * Math.sin(i * 0.06),
          clientY: 440,
          bubbles: true,
        }),
      )
    }
    const samples = ticks
      .slice(1)
      .map((v, i) => v - ticks[i])
      .sort((a, b) => a - b)
    return {
      median: samples[79],
      p95: samples[151],
      // Include a little tolerance for fractional timestamps and refresh drift.
      aboveBudget: Object.fromEntries(
        [60, 120, 144, 240].map((hz) => [
          hz,
          samples.filter((ms) => ms > 1000 / hz + 0.25).length,
        ]),
      ),
      over25: samples.filter((t) => t > 25).length,
      duration: ticks.at(-1) - ticks[0],
      poses: poses.size,
    }
  })
  const z = await metrics()

  await page.mouse.up()
  assert.ok(result.poses > 10, 'camera did not move')
  console.log({
    ...result,
    taskMsPerFrame: (1000 * (z.TaskDuration - a.TaskDuration)) / 160,
    scriptMsPerFrame: (1000 * (z.ScriptDuration - a.ScriptDuration)) / 160,
  })
}
