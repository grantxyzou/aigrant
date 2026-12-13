// Makes public/Grant-Zou-Resume.pdf from the resume's print styles (the resume
// is the Home page, /).
//   npm run resume:pdf
// Builds the site, serves it locally, prints / to a Letter-size PDF with
// a headless Chromium (Playwright, which is not a dependency of this repo: use
// a machine that has it), and records the fingerprint of the resume's source
// files so `npm run build` can tell when the PDF is stale.
import { execFileSync, spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { PDF_PATH, LOCK_PATH, fingerprint } from './resume-pdf-inputs.mjs'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const PORT = 4179
execFileSync('npx', ['vite', 'build'], { stdio: 'inherit' })
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' })

try {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  // The page asks its own API for nothing the resume needs; keep the run offline.
  await page.route('**/api/**', (route) => route.fulfill({ status: 503, body: '{}' }))
  for (let attempt = 0; ; attempt++) {
    try { await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' }); break }
    catch (error) { if (attempt > 40) throw error; await new Promise((r) => setTimeout(r, 250)) }
  }
  await page.evaluate(() => document.fonts.ready)
  const pdf = await page.pdf({ format: 'Letter', preferCSSPageSize: true, printBackground: false })
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length
  writeFileSync(PDF_PATH, pdf)
  writeFileSync(LOCK_PATH, fingerprint() + '\n')
  await browser.close()
  console.log(`make-resume-pdf: wrote ${PDF_PATH} (${Math.round(pdf.length / 1024)} KB, ${pages} page${pages === 1 ? '' : 's'}).`)
  if (pages !== 1) console.warn('make-resume-pdf: the resume no longer fits one page. Trim it or tighten the print styles in src/Resume.css.')
} finally {
  server.kill()
}
