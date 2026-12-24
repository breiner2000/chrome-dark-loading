// Draws the extension icons and the store images: node store/render.mjs
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const icon = (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 128 128">
  <rect x="17" y="17" width="94" height="94" rx="22" fill="#23263a" stroke="#8f9bff" stroke-width="3"/>
  <path d="M75 37a29 29 0 1 0 17 43a25 25 0 0 1-17-43z" fill="#ffd66b"/></svg>`
const FONT = 'font-family:Ubuntu,Arial,sans-serif'
const pane = (label, background, spinner) => `<div style="width:540px"><div style="font-size:28px;margin-bottom:18px;color:#c9cdf5">${label}</div>
  <div style="border-radius:14px;overflow:hidden;border:1px solid #555a7a"><div style="height:46px;background:#34374d;display:flex;align-items:center;gap:9px;padding:0 16px">
  ${'<i style="width:12px;height:12px;border-radius:50%;background:#6d7196"></i>'.repeat(3)}<b style="flex:1;height:24px;border-radius:12px;background:#23263a;margin-left:10px"></b></div>
  <div style="height:350px;background:${background};display:grid;place-items:center"><div style="width:44px;height:44px;border-radius:50%;border:5px solid ${spinner};border-top-color:#8f9bff"></div></div></div></div>`
const screenshot = (title, without, withIt) => `<div style="${FONT};width:1280px;height:800px;background:#141625;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:56px">
  <div style="display:flex;align-items:center;gap:20px;font-size:46px;font-weight:700">${icon(84)}${title}</div>
  <div style="display:flex;gap:56px">${pane(without, '#fff', '#ddd')}${pane(withIt, '#1f1f1f', '#3a3a3a')}</div></div>`
const promo = `<div style="width:440px;height:280px;background:linear-gradient(135deg,#3c46b8,#171a38);display:grid;place-items:center">${icon(210)}</div>`

const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const page = await browser.newPage()
const draw = async (html, width, height, file, transparent = false) => {
  await page.setViewportSize({ width, height })
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0}svg{display:block}</style>${html}`)
  await page.screenshot({ path: path.join(root, file), omitBackground: transparent })
}
for (const size of [16, 48, 128]) await draw(icon(size), size, size, `extension/icons/${size}.png`, true)
await draw(screenshot('No white flash while pages load', 'Without the extension', 'With Dark Loading'), 1280, 800, 'store/screenshot-en.png')
await draw(screenshot('Sin pantallazo blanco al cargar', 'Sin la extensión', 'Con Dark Loading'), 1280, 800, 'store/screenshot-es.png')
await draw(promo, 440, 280, 'store/promo-440x280.png')
await browser.close()
