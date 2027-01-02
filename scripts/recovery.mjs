// Run against a production build. Uses the optional Chrome setup in DEVELOPMENT.md.
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const browser = await chromium.launch({ channel: 'chrome' })
const server = await preview({
  preview: { host: '127.0.0.1', port: 0, open: false },
})
const url = server.resolvedUrls.local[0]

async function check(failure) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 3,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(15000)
  try {
    if (failure === 'download-404') {
      // A tab opened on Simplified Mode can request a retired scene chunk
      // for the first time after a deployment.
      await page.goto(url + 'quick')
      await page.locator('.quick').waitFor()
      await page.route(
        '**/Stage-*.js',
        (route) => route.fulfill({ status: 404 }),
        { times: 1 },
      )
      await page.locator('main .mode-switch').click()
    } else if (failure === 'download' || failure === 'module') {
      await page.route(
        '**/Stage-*.js',
        (route) =>
          failure === 'download'
            ? route.abort()
            : route.fulfill({
                contentType: 'text/javascript',
                body: 'export const Stage = null; throw Error("initialization failed")',
              }),
        { times: 1 },
      )
    } else {
      await page.addInitScript(
        (kind) => {
          if (sessionStorage.getItem('attempted')) return
          sessionStorage.setItem('attempted', 'yes')
          const original = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (type, ...args) {
            if (type.startsWith(kind)) return null
            return original.call(this, type, ...args)
          }
        },
        failure === 'canvas' ? '2d' : 'webgl',
      )
    }
    if (failure !== 'download-404') await page.goto(url + 'outside')
    await page.getByText(new RegExp('Reference ' + failure + ' ·')).waitFor()
    await page.locator('main .mode-switch').click()
    await page.locator('.quick').waitFor()
    await page.locator('.toggle').click()
    await page.getByRole('button', { name: 'Experience', exact: true }).click()
    await page.waitForURL('**/quick#experience')
    await page.locator('main .mode-switch').click()
    // Switching from Experience opens its book over the recovery panel.
    await page.locator('.reading').waitFor()
    await page.keyboard.press('Escape')
    await page.getByText('Reload the pub').click()
    await page.waitForSelector('.scene canvas')
    await page.waitForSelector('#intro', { state: 'detached' })
    assert.equal(await page.locator('.scene-recovery').count(), 0)
    assert.ok(
      await page
        .locator('.scene canvas')
        .evaluate((c) => c.width > 0 && !!c.getContext('webgl2')),
    )
    console.log(failure, 'fallback and reload passed')
  } finally {
    await page.close()
  }
}
async function checkResume() {
  const page = await browser.newPage()
  try {
    const session = await page.context().newCDPSession(page)
    await page.goto(url)
    await page.waitForSelector('.invitation')
    await session.send('Page.setWebLifecycleState', { state: 'frozen' })
    await new Promise((resolve) => setTimeout(resolve, 4200))
    await session.send('Page.setWebLifecycleState', { state: 'active' })
    await page.locator('#intro-world').click()
    await page.waitForSelector('#intro', { state: 'detached' })
    await page.locator('.scene-link').click()
    await page.locator('.scene-link', { hasText: 'Outside' }).waitFor()
    console.log('resume during intro passed')
  } finally {
    await page.close()
  }
}

try {
  await checkResume()
  for (const failure of [
    'download',
    'download-404',
    'module',
    'canvas',
    'webgl',
  ])
    await check(failure)
} finally {
  await browser.close()
  await server.close()
}
