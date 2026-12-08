// Renders the social preview image and PNG icons from the wedding fonts and palette.
// Run: node scripts/make-assets.mjs
import { readFileSync } from 'node:fs'
import { chromium } from '@playwright/test'

const font = (pkg, file) => `data:font/woff2;base64,${readFileSync(`node_modules/${pkg}/files/${file}.woff2`).toString('base64')}`
const faces = `
  @font-face { font-family: Script; src: url(${font('@fontsource/pinyon-script', 'pinyon-script-latin-400-normal')}); }
  @font-face { font-family: Display; font-weight: 600; src: url(${font('@fontsource/cormorant-garamond', 'cormorant-garamond-latin-600-normal')}); }
  body { margin: 0; color: #462d20; font-variant-numeric: lining-nums; }`

const monogram = (size, ink) => `
  <svg width="${size}" height="${size}" viewBox="0 0 200 200">
    <circle cx="100" cy="100" r="96" fill="none" stroke="#bc974c" stroke-width="2"/>
    <circle cx="100" cy="100" r="86" fill="none" stroke="#bc974c" stroke-width="1"/>
    <g font-family="Script" font-size="88" text-anchor="middle" fill="${ink}"><text x="68" y="118">D</text><text x="136" y="138">R</text></g>
  </svg>`

const flower = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${Array.from({ length: 7 }, (_, i) =>
  `<path d="M0 0C-9-8-7-22 0-24 7-22 9-8 0 0Z" transform="rotate(${i * 51.4})" fill="#fffdf8" stroke="#a66a47"/>`).join('')}<circle r="4" fill="#bc974c"/></g>`

const preview = `<style>${faces}
  .card { width: 1200px; height: 630px; box-sizing: border-box; position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center;
    background: repeating-linear-gradient(0deg, rgb(255 255 255 / .35) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgb(255 255 255 / .25) 0 1px, transparent 1px 3px), #e8dcc5; }
  .card::before { content: ''; position: absolute; inset: 24px; border: 2px solid #bc974c; outline: 1px solid #bc974c; outline-offset: -10px; }
  p { margin: 0; font-family: Display; letter-spacing: .3em; text-transform: uppercase; font-size: 30px; }
  h1 { margin: 6px 0 14px; font-family: Script; font-weight: 400; font-size: 150px; line-height: 1.15; }
  svg.sprigs { position: absolute; inset: 0; }</style>
  <div class="card">
    <svg class="sprigs" width="1200" height="630" viewBox="0 0 1200 630">${flower(100, 100, 1.8)}${flower(165, 70, 1.1)}${flower(70, 170, 0.9)}${flower(1100, 530, 1.8)}${flower(1035, 560, 1.1)}${flower(1130, 460, 0.9)}</svg>
    ${monogram(150, '#462d20')}
    <h1>Donna &amp; Rain</h1>
    <p>Saturday, July 17, 2027</p>
    <p style="font-size:22px;margin-top:18px;color:#7f4a2e">#ItsDonnaBeRain</p>
  </div>`

const icon = (size) => `<style>${faces}</style><div style="width:${size}px;height:${size}px;background:#e8dcc5;display:grid;place-items:center">${monogram(size * 0.92, '#462d20')}</div>`

const browser = await chromium.launch()
const page = await browser.newPage()
async function render(html, width, height, path, options = {}) {
  await page.setViewportSize({ width, height })
  await page.setContent(html)
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path, ...options })
}
await render(preview, 1200, 630, 'public/images/social-preview.jpg', { type: 'jpeg', quality: 86 })
await render(icon(180), 180, 180, 'public/icons/apple-touch-icon.png')
await render(icon(48), 48, 48, 'public/icons/favicon-48.png')
await browser.close()
