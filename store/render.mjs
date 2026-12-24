// Draws the extension icons and the store images, black with colored borders, and checks
// that none has white in it: node store/render.mjs
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { PNG } from 'pngjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const BORDER = '#8f9bff'
// The store asks for 16 px of transparent padding around the 128 px icon.
const icon = (size, padding = 0) => {
  const line = Math.max(1, Math.round(size / 24))
  const side = size - 2 * padding - line
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect x="${padding + line / 2}" y="${padding + line / 2}"
    width="${side}" height="${side}" rx="${side * 0.2}" fill="#000" stroke="${BORDER}" stroke-width="${line}"/></svg>`
}
const browserWindow = (width, height) => `<div style="width:${width}px;height:${height}px;background:#000;border:3px solid ${BORDER};border-radius:20px">
  <div style="height:58px;border-bottom:3px solid ${BORDER};display:flex;align-items:center;gap:12px;padding:0 22px">
  ${`<i style="width:15px;height:15px;border-radius:50%;border:2px solid ${BORDER}"></i>`.repeat(3)}<b style="flex:1;height:30px;border-radius:15px;border:2px solid ${BORDER};margin-left:12px"></b></div>
  <div style="height:${height - 64}px;display:grid;place-items:center"><div style="width:60px;height:60px;border-radius:50%;border:5px solid #2b2f55;border-top-color:${BORDER}"></div></div></div>`
const stage = (width, height, content) => `<div style="width:${width}px;height:${height}px;background:#000;color:${BORDER};font:700 48px Ubuntu,Arial,sans-serif;
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:48px">${content}</div>`

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const page = await browser.newPage()
const draw = async (html, width, height, file) => {
  await page.setViewportSize({ width, height })
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0}svg{display:block}</style>${html}`)
  const { data } = PNG.sync.read(await page.screenshot({ path: path.join(root, file), omitBackground: true }))
  let brightest = 0
  let black = 0
  let visible = 0
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue
    visible++
    // White is high in all three channels, so the lowest one tells it from a color.
    const lowest = Math.min(data[i], data[i + 1], data[i + 2])
    if (data[i + 3] > 127) brightest = Math.max(brightest, lowest)
    if (Math.max(data[i], data[i + 1], data[i + 2]) === 0) black++
  }
  const ok = brightest < 170
  if (!ok) process.exitCode = 1
  console.log(ok ? 'OK  ' : 'WHITE', `${width}x${height}`, `${Math.round((100 * black) / visible)}% black`, `whitest ${brightest}/255`, file)
}
for (const size of [16, 48]) await draw(icon(size), size, size, `extension/icons/${size}.png`)
await draw(icon(128, 16), 128, 128, 'extension/icons/128.png')
await draw(stage(1280, 800, `Sin pantallazo blanco al cargar${browserWindow(980, 560)}`), 1280, 800, 'store/screenshot-es.png')
await draw(stage(1280, 800, `No white flash while pages load${browserWindow(980, 560)}`), 1280, 800, 'store/screenshot-en.png')
await draw(stage(440, 280, browserWindow(340, 200)), 440, 280, 'store/promo-440x280.png')
await draw(stage(1400, 560, browserWindow(860, 420)), 1400, 560, 'store/marquee-1400x560.png')
await browser.close()
