// What the site says about Grant in his own words, outside the resume: the
// introduction on Home (under "About me") and the About page. The pages render
// it, and scripts/export-knowledge.mjs hands the same words to the Ask chat, so
// the chat can never say something the pages don't.
//
// `source` is the citation id (api/_lib/sources.js) the chat cites for that text.
//
// A paragraph is written as pieces: plain text, or { text, href } where the
// words link to a page on this site.

const plain = (pieces) => pieces.map((piece) => (typeof piece === 'string' ? piece : piece.text)).join('')

// On Home, under "About me" (and in the resume PDF, src/resume.js).
export const intro = {
  source: 'about',
  text: 'I work on cloud infrastructure experiences for Microsoft Azure. Complex systems need clear state. I learn how they work first, then build the bridge between what the system knows and what makes sense to people.',
}

// The About page (Grant, 2026-12-13: "build the Home and About proposal",
// from the canvas board "Proposal: About me"). The greeting, then a concrete
// first line, then the line he has kept since 2026-12-02. The badminton link
// opens the BPM case study.
const bioParagraphs = [
  ['Hey, thanks for stopping by.'],
  ['Lately I’ve been learning the physics of stringing a ', { text: 'badminton', href: '/work/bpm' }, ' racket, and how to mix two tracks into one rhythm.'],
  ['To me knowledge is exciting, and design has taught me everything I need to be curious, quick to spot patterns, and authentic.'],
]

export const bio = {
  source: 'about-me',
  paragraphs: bioParagraphs,
  text: bioParagraphs.map(plain).join('\n\n'),
}

// The rest of the About page, in its order. Grant's own words ("Grant's own
// words", 2026-12-13), lightly edited on the canvas. `id` is the section's
// anchor and `menu` its words in the menu under the greeting.
export const about = {
  source: 'about-me',
  believe: {
    id: 'believe',
    label: 'What I believe',
    menu: 'what I believe',
    text: 'I think it’s too early to decide that AI replaces people. AI should grow what people know, and those people should stay aware of what’s made up versus true. Those people become the best practices that steer AI.',
  },
  ai: {
    id: 'ai',
    label: 'How I work with AI',
    menu: 'how I work with AI',
    cards: [
      {
        title: 'Closing the gap with engineers',
        text: 'The hard part was never the visuals. When backend asked me to split date and time into two inputs, AI helped me understand why, and ask the right questions about the system behind it.',
      },
      {
        title: 'Learning from my mistakes',
        text: 'I’ve trusted what AI gave me without reviewing all of it, then walked into a design review unsure how to defend a decision. So I built a knowledge vault that keeps only verified facts, so AI doesn’t fill the gaps with made-up ones.',
      },
      {
        title: 'Learning a new domain',
        text: 'When I moved into infrastructure, I wasn’t sure it was my domain. AI made complex concepts tangible through analogies I could follow, and I grew to love storage, the foundation so much software depends on.',
      },
    ],
    note: 'The chat at the bottom works the same way: it only answers from what’s written on this site, with a source.',
  },
  afterWork: {
    id: 'after-work',
    label: 'After work',
    menu: 'what I build after work',
    text: 'As a designer I’m trained to follow patterns, then recognize them, then introduce them. AI let me take an idea all the way to something usable: a badminton app that takes stringing requests and tracks my inventory. Starting a 0–1 project after work became my “guilty pleasure.”',
  },
}

// Everything on the About page, as the chat reads it.
export const aboutText = [
  bio.text,
  `${about.believe.label}: ${about.believe.text}`,
  `${about.ai.label}:\n${about.ai.cards.map((c) => `- ${c.title}. ${c.text}`).join('\n')}\n${about.ai.note}`,
  `${about.afterWork.label}: ${about.afterWork.text}`,
].join('\n\n')
