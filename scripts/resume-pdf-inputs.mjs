// The files the resume PDF is made from, and one fingerprint of them all.
// make-resume-pdf.mjs records the fingerprint when it writes the PDF;
// check-resume-pdf.mjs (part of `npm run build`) compares it, so a resume
// edited without remaking its PDF cannot be deployed.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const PDF_PATH = 'public/Grant-Zou-Resume.pdf'
export const LOCK_PATH = 'scripts/resume-pdf.lock'

const INPUTS = ['src/resume.js', 'src/profile.js', 'src/config.js', 'src/Resume.jsx', 'src/Resume.css']

export function fingerprint() {
  const hash = createHash('sha256')
  for (const file of INPUTS) hash.update(file).update('\0').update(readFileSync(file)).update('\0')
  return hash.digest('hex')
}
