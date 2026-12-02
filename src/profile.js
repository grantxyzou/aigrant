// What the homepage says about Grant: the intro, the sidebar bio and the work
// history. The page renders it, and scripts/export-knowledge.mjs hands the same
// words to the Ask chat, so the chat can never say something the page doesn't.
//
// `source` is the citation id (api/_lib/sources.js) the chat cites for that text.

export const intro = {
  source: 'about',
  text: 'I’m a product designer at Microsoft Azure. I design AI and complex systems so they never imply more certainty than they have. Outside work I own BPM, a badminton club app that AI agents build from my plans.',
}

// The bio links its one keyword ("badminton") to the BPM case study.
// First person, like the rest of the page (Grant approved the /voice draft,
// 2026-12-02: "voice is good").
export const bio = {
  source: 'about',
  before: 'I remix music, try new technology early, and keep my rhythm through ',
  link: 'badminton',
  after: ' and running. To me design is storytelling: it should connect people, whether that’s in a beat, an interface or a shared moment.',
}

// One line each: the 30-second rule (a recruiter skims the first line of every
// entry). Deeper detail lives in the case studies, or on request.
//
// A description is written as lines, and a line as pieces: plain text, or
// { text, href } where the words themselves link to the write-up. The plain
// `description` (what the chat reads) and `viewWork` (the write-ups in page
// order) are worked out from the lines below, so they cannot drift apart.
const work = [
  {
    source: 'work-azure',
    company: 'Microsoft · Azure',
    period: '2022 – Present',
    // Three lines, one per product, newest first.
    lines: [
      [{ text: 'Storage Mover', href: '/work/azure-storage-mover-s3' }, ': I own the end-to-end migration flows, GA since Oct 2026.'],
      [{ text: 'Azure Files', href: '/work/azure-files' }, ': I designed the file share as its own top-level resource.'],
      [{ text: 'Cost Management', href: '/work/microsoft-cost-management' }, ': I led design, including the first Copilot cost skill.'],
    ],
    requestDetails: 'Copilot for Azure'
  },
  {
    source: 'work-history',
    company: 'Jungle Scout',
    period: '2020 – 2022',
    lines: [
      ['I took ', { text: 'Advertising Analytics', href: '/work/advertising-analytics' }, ' from 6 customer interviews and a 216-person survey to a shipped feature. It was the product’s first new feature since 2021.'],
    ],
  },
  {
    source: 'work-history',
    company: 'Visier',
    period: '2018 – 2019',
    lines: [
      ['People analytics. I designed chart controls that kept large data sets honest, and a mobile-first careers site.'],
    ],
  },
]

export const experience = work.map((job) => ({
  ...job,
  description: job.lines
    .map((line) => line.map((piece) => (typeof piece === 'string' ? piece : piece.text)).join(''))
    .join('\n'),
  viewWork: job.lines.flat().filter((piece) => typeof piece !== 'string').map((piece) => piece.href),
}))
