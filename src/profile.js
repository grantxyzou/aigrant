// What the homepage says about Grant: the intro, the sidebar bio and the work
// history. The page renders it, and scripts/export-knowledge.mjs hands the same
// words to the Ask chat, so the chat can never say something the page doesn't.
//
// `source` is the citation id (api/_lib/sources.js) the chat cites for that text.

export const intro = {
  source: 'about',
  text: 'I work on cloud infrastructure experiences for Microsoft Azure. Complex systems need clear state. I learn how they work first, then build the bridge between what the system knows and what makes sense to people.',
}

// The bio card, as paragraphs. A paragraph is written as pieces: plain text,
// or { text, href } where the words link (badminton opens the BPM case study).
// Grant's own words from the canvas (2026-12-02).
const bioParagraphs = [
  ['Hey, thanks for stopping by.'],
  ['I recently started to dive deep into interesting concepts. From playing ', { text: 'badminton', href: '/work/bpm' }, ' to the physics of stringing rackets. Listening to music to mixing two tracks in a coherent rhythm.'],
  ['To me knowledge is exciting and design has taught me everything I need to be curious, quick to spot patterns, and authentic. Created this space to share my learning.'],
]

const plain = (pieces) => pieces.map((piece) => (typeof piece === 'string' ? piece : piece.text)).join('')

export const bio = {
  source: 'about',
  paragraphs: bioParagraphs,
  text: bioParagraphs.map(plain).join('\n\n'),
}

// One line each: the 30-second rule (a recruiter skims the first line of every
// entry). Deeper detail lives in the case studies, or on request.
//
// A job is one or more groups (Microsoft has three: Azure Storage, Cost
// Management and Copilot for Azure), each with a heading and lines. A line is
// written as pieces: plain text, or { text, href } where the words themselves
// link to the write-up. A group with `requestDetails` ends in an email link
// instead. `company` names the whole job: a "read as" lens shows it over its
// own wording. The plain `description` (what the chat reads) and `viewWork`
// (the write-ups in page order) are worked out from the groups, so they cannot
// drift apart.
const work = [
  {
    source: 'work-azure',
    company: 'Microsoft · Azure',
    period: '2022 – Present',
    groups: [
      {
        name: 'Microsoft · Azure Storage',
        lines: [
          [{ text: 'Storage Mover', href: '/work/azure-storage-mover-s3' }, ': I own the end-to-end migration flows, GA since Oct 2026.'],
          [{ text: 'Azure Files', href: '/work/azure-files' }, ': I designed the file share as its own top-level resource.'],
        ],
      },
      {
        name: 'Microsoft · Cost Management',
        lines: [
          [{ text: 'Cost Management', href: '/work/microsoft-cost-management' }, ': I led design, including the first Copilot cost skill.'],
        ],
      },
      { name: 'Microsoft · Copilot for Azure', lines: [], requestDetails: 'Copilot for Azure' },
    ],
  },
  {
    source: 'work-history',
    company: 'Jungle Scout',
    period: '2020 – 2022',
    groups: [{
      name: 'Jungle Scout',
      lines: [
        ['Led design on both enterprise and consumer products. On ', { text: 'Advertising Analytics', href: '/work/advertising-analytics' }, ' I took an idea from 6 customer interviews and a 216-person survey to a shipped feature.'],
      ],
    }],
  },
  {
    source: 'work-history',
    company: 'Visier',
    period: '2018 – 2019',
    groups: [{
      name: 'Visier',
      lines: [
        ['Learning! I designed data visualizations and controls: some kept large data sets honest, others kept small ones private.'],
        ['Guided by my mentor, I proposed a refresh of the careers site. It shipped in 2019, mobile-first.'],
      ],
    }],
  },
]

export const experience = work.map((job) => ({
  ...job,
  description: job.groups
    .filter((g) => g.lines.length)
    .map((g) => [job.groups.length > 1 ? `${g.name}:` : null, ...g.lines.map(plain)].filter(Boolean).join('\n'))
    .join('\n'),
  requestDetails: job.groups.map((g) => g.requestDetails).filter(Boolean).join(', ') || null,
  viewWork: job.groups.flatMap((g) => g.lines.flat()).filter((piece) => typeof piece !== 'string').map((piece) => piece.href),
}))
