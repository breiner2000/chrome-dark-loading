// Loads slow pages in the installed Chrome with and without the extension and
// Chrome's automatic dark mode, records every
// frame Chrome presents and reports how long the page area was light before its content.
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright-core'
import { PNG } from 'pngjs'

const EXTENSION = path.resolve(import.meta.dirname ?? new URL('.', import.meta.url).pathname, '../extension')
const OUT = path.resolve(EXTENSION, '../test/out')
const LIVE = process.argv.includes('--live')
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const DARK_PAGE = 'html,body{background:#101418;color:#eee}'
const CSP = "default-src 'self'; style-src 'self'; script-src 'self'"

const routes = {
  // The document's head arrives, the rest takes a second.
  '/slow-body': async (res) => {
    res.write(`<!doctype html><title>a</title><style>${DARK_PAGE}</style><body style="background:#fff">` + ' '.repeat(2048))
    await wait(1000)
    res.end('<h1>Content</h1>')
  },
  '/slow-css': async (res) => res.end('<!doctype html><link rel=stylesheet href=/slow.css><h1>Content</h1>'),
  // An empty white shell that draws itself with JavaScript, under a strict CSP.
  '/spa': async (res) => res.end('<!doctype html><link rel=stylesheet href=/white.css><body><div id=root></div><script src=/app.js></script>'),
  '/blank': async (res) => res.end('<!doctype html><body></body>'),
  '/light': async (res) => res.end('<!doctype html><h1>Light page</h1>'),
  '/white-block': async (res) => res.end('<!doctype html><div style="position:fixed;inset:0;background:#fff"><h1>Content</h1></div>'),
  '/iframe': async (res) => res.end('<!doctype html><body style="background:#fff"><iframe src=/light></iframe>'),
}
const assets = {
  '/slow.css': ['text/css', DARK_PAGE, 1000],
  '/white.css': ['text/css', 'body{background:#fff}', 0],
  '/app.js': ['text/javascript', "setTimeout(()=>{document.body.style.background='#101418';root.innerHTML='<h1 style=color:#eee>App</h1>'},1000)", 0],
}
const server = http.createServer(async (req, res) => {
  if (assets[req.url]) {
    const [type, body, delay] = assets[req.url]
    await wait(delay)
    return res.writeHead(200, { 'content-type': type }).end(body)
  }
  if (!routes[req.url]) return res.writeHead(404).end()
  res.writeHead(200, { 'content-type': 'text/html', ...(req.url === '/spa' && { 'content-security-policy': CSP }) })
  await routes[req.url](res)
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const base = `http://127.0.0.1:${server.address().port}`

const luminance = (png) => {
  let sum = 0
  for (let i = 0; i < png.data.length; i += 4) sum += (png.data[i] + png.data[i + 1] + png.data[i + 2]) / 3
  return Math.round(sum / (png.data.length / 4))
}

async function record(context, url, name) {
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  const frames = []
  cdp.on('Page.screencastFrame', ({ data, sessionId, metadata }) => {
    frames.push({ at: metadata.timestamp, data })
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {})
  })
  await cdp.send('Page.startScreencast', { format: 'png', maxWidth: 480, maxHeight: 300, everyNthFrame: 1 })
  await wait(300)
  const navigationStart = Date.now() / 1000
  await page.goto(url, { waitUntil: 'domcontentloaded' })
  await wait(3000)
  const final = await page.screenshot()
  fs.writeFileSync(path.join(OUT, `${name}.png`), final)
  await page.close()
  return {
    timeline: frames
      .filter((frame) => frame.at >= navigationStart)
      .map((frame) => [Math.round((frame.at - navigationStart) * 1000), luminance(PNG.sync.read(Buffer.from(frame.data, 'base64')))]),
    final: luminance(PNG.sync.read(final)),
  }
}

fs.mkdirSync(OUT, { recursive: true })
const urls = LIVE
  ? { google: 'https://www.google.com/', signin: 'https://accounts.google.com/', wikipedia: 'https://es.wikipedia.org/wiki/Costa_Rica', github: 'https://github.com/', nacion: 'https://www.nacion.com/' }
  : Object.fromEntries(Object.keys(routes).map((route) => [route.slice(1), base + route]))
const results = {}
// Both browsers run at the same time, each with its own profile.
await Promise.all(['without', 'with'].map(async (mode) => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'dark-loading-'))
  // The same entry chrome://flags writes for "Enabled with selective inversion of non-image elements".
  if (mode === 'with')
    fs.writeFileSync(path.join(profile, 'Local State'), JSON.stringify({ browser: { enabled_labs_experiments: ['enable-force-dark@6'] } }))
  const context = await chromium.launchPersistentContext(profile, {
    executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
    headless: false,
    colorScheme: 'dark',
    viewport: { width: 960, height: 600 },
    ignoreDefaultArgs: ['--disable-extensions'],
    args: ['--headless=new', ...(mode === 'with' ? [`--disable-extensions-except=${EXTENSION}`, `--load-extension=${EXTENSION}`] : [])],
  })
  for (const [name, url] of Object.entries(urls)) {
    const result = await record(context, url, `${name}-${mode}`)
    ;(results[name] ??= {})[mode] = result
    console.log(mode.padEnd(8), name.padEnd(10), 'final', result.final, 'brightest', Math.max(...result.timeline.map(([, light]) => light)), 'frames [ms, light]', JSON.stringify(result.timeline.slice(0, 12)))
  }
  await context.close()
  fs.rmSync(profile, { recursive: true, force: true })
}))
server.close()

if (!LIVE) {
  const failures = []
  const check = (ok, message) => ok || failures.push(message)
  const LIGHT = 128
  for (const [name, { with: result }] of Object.entries(results)) {
    check(result.final < LIGHT, `${name}: must end dark`)
    check(!result.timeline.some(([, light]) => light > LIGHT), `${name}: light frame`)
  }
  check(results.spa.without.timeline.some(([, light]) => light > LIGHT), 'control: the flash was not reproduced without the extension')
  console.log(failures.length ? `FAILED\n${failures.join('\n')}` : 'OK')
  process.exitCode = failures.length ? 1 : 0
}
