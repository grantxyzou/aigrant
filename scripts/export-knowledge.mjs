// Builds everything the AI features know, from what the site publishes. Runs as
// the first step of `npm run build`, so the deployed API always matches the
// deployed pages. The outputs are committed too, so the API runs locally
// without a build. They are JS modules, so the function bundler always
// includes them.
//
// 1. api/_lib/caseStudies.generated.js: the case studies, section by section,
//    for the story composer (api/story.js). Each block it writes cites the
//    section ids listed here.
// 2. api/_lib/knowledge.generated.js: the Ask chat's knowledge, grouped by
//    citation id (api/_lib/sources.js). A case-study section belongs to the source whose
//    anchor it sits under; Home's resume (src/resume.js) and the About page
//    (src/profile.js) carry their own source ids; api/_lib/facts.json fills
//    [[background]]. There is no second,
//    hand-written copy of any fact.
import { readFileSync, writeFileSync } from 'node:fs'
import { caseStudies } from '../src/caseStudies.js'
import { highlightLines } from '../src/highlights.js'
import { intro, aboutText, about } from '../src/profile.js'
import { resume } from '../src/resume.js'

import { SOURCES } from '../api/_lib/sources.js'

const blockText = (b) => [
  ...(b.body || []),
  ...(b.list || []).map((x) => `- ${x}`),
  ...(b.callout?.body || []),
].join('\n')
const hasText = (b) => b.body || b.list || b.callout

// 1. Case studies for the story composer
const stories = {}
for (const [slug, cs] of Object.entries(caseStudies)) {
  stories[slug] = {
    title: cs.title,
    navLabel: cs.navLabel || cs.title,
    // The highlights come first, as a section the page anchors at #highlights.
    sections: [
      ...(cs.highlights ? [{ id: 'highlights', label: 'Highlights', text: highlightLines(cs).join('\n') }] : []),
      ...cs.sections
        .filter((b) => b.id && hasText(b))
        .map((b) => ({ id: b.id, label: b.heading || b.callout.label, text: blockText(b) })),
    ],
  }
}

// 2. The chat's knowledge, by source id
const knowledge = Object.fromEntries(
  Object.entries(SOURCES).map(([id, s]) => [id, { label: s.label, href: s.href, text: [] }]),
)
const add = (id, text) => {
  if (!knowledge[id]) throw new Error(`export-knowledge: unknown source id "${id}"`)
  knowledge[id].text.push(text)
}

const pieceText = (pieces) => pieces.map((p) => (typeof p === 'string' ? p : p.text)).join('')
add(intro.source, `Home, "About me" (written by Grant, first person): ${intro.text}`)
add(about.source, `The About page (written by Grant, first person):\n${aboutText}`)
for (const e of resume.experience) {
  add(e.source, `${e.title}, ${e.where} (written by Grant, first person): ${e.paragraphs.map(pieceText).join(' ')}`)
}

for (const [slug, cs] of Object.entries(caseStudies)) {
  // This case study's sources, in page order: the section each one links to.
  const anchors = Object.entries(SOURCES)
    .filter(([, s]) => s.href?.startsWith(`/work/${slug}#`))
    .map(([id, s]) => ({ id, section: s.href.split('#')[1] }))
  if (!anchors.length) continue
  const at = (sectionId) => anchors.find((a) => a.section === sectionId)?.id
  let current = anchors[0].id
  add(current, [
    `Case study "${cs.title}": ${cs.subtitle} (written by Grant, first person)`,
    ...highlightLines(cs),
    ...(cs.meta || []).map((m) => `${m.label}: ${m.value}`),
  ].join('\n'))
  for (const b of cs.sections) {
    current = at(b.id) || current
    if (!hasText(b)) continue
    const heading = b.heading || b.callout?.label
    add(current, (heading ? `${heading}\n` : '') + blockText(b))
  }
}

const facts = JSON.parse(readFileSync(new URL('../api/_lib/facts.json', import.meta.url), 'utf8')).facts
facts.forEach((f) => add('background', f))

const empty = Object.entries(knowledge).filter(([, k]) => !k.text.length).map(([id]) => id)
if (empty.length) throw new Error(`export-knowledge: no text for source(s) ${empty.join(', ')}`)

const write = (file, data) => writeFileSync(
  new URL(`../api/_lib/${file}`, import.meta.url),
  `// Written by scripts/export-knowledge.mjs from the published pages. Do not edit.\nexport default ${JSON.stringify(data, null, 2)}\n`,
)
write('caseStudies.generated.js', stories)
write('knowledge.generated.js', Object.fromEntries(
  Object.entries(knowledge).map(([id, k]) => [id, { label: k.label, text: k.text.join('\n\n') }]),
))
console.log(`export-knowledge: ${Object.keys(stories).length} case studies, ${Object.keys(knowledge).length} sources → api/_lib/`)
