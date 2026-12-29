import { createRequire } from 'node:module'
import { createServer } from 'vite'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { introDuration } from '../../src/introTiming.ts'
const { chromium } = createRequire(import.meta.url)('playwright-core')
const server = await createServer({
  server: { host: '127.0.0.1', port: 0 },
  appType: 'custom',
})
server.middlewares.use('/render', (_, res) => {
  res.setHeader('Content-Type', 'text/html')
  res.end('<!doctype html>')
})
const dir = mkdtempSync(tmpdir() + '/portfolio-intro-')
let browser
try {
  await server.listen()
  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0] + 'render')
  await page.evaluate(async () => {
    window.renderFrame = await (
      await import('/scripts/intro/frame.ts')
    ).prepare()
  })
  const fps = 60,
    count = Math.round((introDuration * fps) / 1000)
  for (let i = 0; i < count; i++) {
    const data = await page.evaluate(
      (t) => window.renderFrame(t),
      i / (count - 1),
    )
    writeFileSync(dir + '/' + i + '.jpg', Buffer.from(data, 'base64'))
  }
  const encode = (...args) =>
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args])
  encode(
    '-framerate',
    String(fps),
    '-i',
    dir + '/%d.jpg',
    '-an',
    '-c:v',
    'libx264',
    '-crf',
    '17',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    'src/assets/umbrella.mp4',
  )
  encode(
    '-i',
    'src/assets/umbrella.mp4',
    '-frames:v',
    '1',
    '-vf',
    'scale=960:540',
    '-q:v',
    '5',
    'src/assets/umbrella.jpg',
  )
} finally {
  await browser?.close()
  await server.close()
  rmSync(dir, { recursive: true, force: true })
}
