// Fails the build when the resume changed and its PDF was not remade.
// The resume (the Home page) and public/Grant-Zou-Resume.pdf must say the same thing.
import { existsSync, readFileSync } from 'node:fs'
import { PDF_PATH, LOCK_PATH, fingerprint } from './resume-pdf-inputs.mjs'

const recorded = existsSync(LOCK_PATH) ? readFileSync(LOCK_PATH, 'utf8').trim() : null
if (!existsSync(PDF_PATH) || recorded !== fingerprint()) {
  console.error(`check-resume-pdf: ${PDF_PATH} is out of date with the resume page.`)
  console.error('Run `npm run resume:pdf` (it needs Playwright with Chromium) and commit the PDF and scripts/resume-pdf.lock.')
  process.exit(1)
}
console.log('check-resume-pdf: the PDF matches the resume page.')
