// Fails the build when the Ask chat could cite a link that goes nowhere:
// every href in api/_lib/sources.js must name a real case study and a real section
// id on it (src/caseStudies.js), or an anchor on Home or About listed below. It also
// checks that the canned fallback answers and the few-shot examples cite only
// known sources.
import { readFileSync } from 'node:fs'
import { caseStudies } from '../src/caseStudies.js'
import { about } from '../src/profile.js'

import { SOURCES } from '../api/_lib/sources.js'
const HOME_ANCHORS = ['work', 'about', 'project'] // ids rendered by src/Resume.jsx
const ABOUT_ANCHORS = [about.ai.id, about.afterWork.id] // ids rendered by src/About.jsx

const problems = []
for (const [id, { href }] of Object.entries(SOURCES)) {
  if (href === null) continue
  const url = new URL(href, 'https://grantzou.com')
  const anchor = url.hash.slice(1)
  if (url.pathname === '/') {
    if (anchor && !HOME_ANCHORS.includes(anchor)) problems.push(`${id}: Home has no #${anchor}`)
    continue
  }
  if (url.pathname === '/about') {
    if (anchor && !ABOUT_ANCHORS.includes(anchor)) problems.push(`${id}: About has no #${anchor}`)
    continue
  }
  const slug = url.pathname.replace(/^\/work\//, '').replace(/\/$/, '')
  const cs = caseStudies[slug]
  if (!url.pathname.startsWith('/work/') || !cs) { problems.push(`${id}: no case study at ${url.pathname}`); continue }
  const atHighlights = anchor === 'highlights' && cs.highlights?.length // the page's top, rendered by CaseStudy.jsx
  if (anchor && !atHighlights && !cs.sections.some((b) => b.id === anchor)) problems.push(`${id}: ${slug} has no section #${anchor}`)
}

const ask = readFileSync(new URL('../api/ask.js', import.meta.url), 'utf8')
const examples = readFileSync(new URL('../api/_lib/examples.js', import.meta.url), 'utf8')
for (const [file, text] of [['ask.js', ask], ['examples.js', examples]]) {
  for (const [, inner] of text.matchAll(/\[\[([a-z-]+(?:\s*,\s*[a-z-]+)*)\]\]/g)) {
    for (const id of inner.split(',').map((x) => x.trim())) {
      if (!/^id\d?$/.test(id) && !SOURCES[id]) problems.push(`${file}: cites unknown source [[${id}]]`)
    }
  }
}

if (problems.length) {
  console.error('Ask chat sources are out of step with the site:\n  ' + problems.join('\n  '))
  process.exit(1)
}
console.log(`check-sources: ${Object.keys(SOURCES).length} sources, all links resolve`)
