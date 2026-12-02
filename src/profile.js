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
export const experience = [
  {
    source: 'work-azure',
    company: 'Microsoft · Azure',
    period: '2022 – Present',
    description: 'I design Copilot for Azure: an AI skill for cost management, an agent that guides people through data migration, and the design system the two share.',
    viewWork: ['/work/azure-storage-mover-s3', '/work/azure-files', '/work/microsoft-cost-management'],
    requestDetails: 'Copilot for Azure'
  },
  {
    source: 'work-history',
    company: 'Jungle Scout',
    period: '2020 – 2022',
    description: 'I took Advertising Analytics from 6 customer interviews and a 216-person survey to a shipped feature. It was the product’s first new feature since 2021.',
    viewWork: ['/work/advertising-analytics'],
  },
  {
    source: 'work-history',
    company: 'Visier',
    period: '2018 – 2019',
    description: 'People analytics. I designed chart controls that kept large data sets honest, and a mobile-first careers site.',
    viewWork: [],
  },
]
