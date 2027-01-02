// Run against the production build with the optional Playwright setup.
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { preview } from 'vite'

const { chromium, webkit } = createRequire(import.meta.url)('playwright-core')
const server = await preview({ preview: { host: '127.0.0.1', port: 4178 } })
const origin = server.resolvedUrls.local[0]
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
    try {
      // Even a stalled scene must leave both choices available past the old timeout.
      const welcome = await browser.newPage({
        viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true,
        reducedMotion: 'reduce',
      })
      await welcome.route('**/Stage-*.js', route => route.abort())
      await welcome.goto(origin)
      await welcome.waitForTimeout(6200)
      await welcome.locator('#intro-quick').tap()
      await welcome.locator('.quick').waitFor()
      assert.equal(welcome.url(), origin + 'quick')
      await welcome.goto(origin)
      await welcome.locator('#intro-world').press('Enter')
      await welcome.waitForSelector('#intro', { state: 'detached' })
      assert.equal(welcome.url(), origin + 'outside')
      await welcome.close()

      for (const [width, height] of [[320, 568], [390, 844], [844, 390], [1440, 900]]) {
        const touch = width < 1024
        console.log(engine.name(), width, height)
        const page = await browser.newPage({
          viewport: { width, height }, hasTouch: touch, isMobile: touch,
          reducedMotion: width === 390 || width === 1440 ? 'no-preference' : 'reduce',
        })
        page.setDefaultTimeout(5000)
        const errors = []
        page.on('pageerror', error => errors.push(error.message))
        page.on('request', request => {
          if (/\/Stage-.*\.js/.test(request.url())) errors.push('Scene loaded')
        })
        await page.goto(origin + 'quick#projects')
        const track = page.locator('#project-track')
        await track.waitFor()
        await page.evaluate(() => document.fonts.ready)
        await page.locator(".quick").evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
        const count = width < 761 ? 1 : width < 1251 ? 2 : 3
        const total = await track.locator('article').count()
        const status = page.locator('.project-controls [role=status]')
        async function check(first) {
          const label = count === 1 ? first : first + '–' + (first + count - 1)
          await page.waitForFunction(expected => {
            const track = document.querySelector('#project-track')
            const left = track.children[expected - 1].getBoundingClientRect().left
            return Math.abs(left - track.getBoundingClientRect().left) < 1
          }, first)
          await status.filter({ hasText: label + ' / ' + total }).waitFor()
        }
        await check(1)
        const heading = await page.locator('#projects > h2').boundingBox()
        assert.ok(heading.y >= 0 && heading.y < height / 2, 'Deep link missed Projects')
        if (process.env.CI) {
          await page.screenshot({ animations: 'disabled', path: `quick-review/${engine.name()}-${width}.png` })
        }
        assert.ok(await page.locator('.quick, #projects article').evaluateAll(
          els => els.every(el => el.scrollWidth <= el.clientWidth + 1),
        ), 'Unexpected horizontal overflow')
        const next = page.getByRole('button', { name: 'Next project', exact: true })
        const box = await next.boundingBox()
        assert.ok(box.width >= 44 && box.height >= 44)
        for (let i = 2; i <= total - count + 1; i++) {
          if (touch) await next.tap()
          else await next.click()
          await check(i)
        }
        assert.equal(await next.getAttribute('aria-disabled'), 'true')
        await track.press('ArrowLeft')
        await check(total - count)
        await track.press('ArrowRight')
        await check(total - count + 1)
        assert.deepEqual(errors, [])
        await page.close()
      }
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
