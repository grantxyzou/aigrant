// What the homepage says about Grant: the intro, the sidebar bio and the work
// history. The page renders it, and scripts/export-knowledge.mjs hands the same
// words to the Ask chat, so the chat can never say something the page doesn't.
//
// `source` is the citation id (api/_lib/sources.js) the chat cites for that text.

export const intro = {
  source: 'about',
  text: 'Product designer at Microsoft Azure. I design AI and complex systems that tell the truth about their state, and I own BPM, a product built end to end with AI agents.',
}

// The bio links its one keyword ("badminton") to the BPM case study.
export const bio = {
  source: 'about',
  before: 'Grant remixes music, experiments with new technologies, and keeps rhythm in life through ',
  link: 'badminton',
  after: ' and running. He sees design as storytelling: blending experience and connection, whether in beats, interfaces, or shared moments.',
}

// One line each: the 30-second rule (a recruiter skims the first line of every
// entry). Deeper detail lives in the case studies, or on request.
export const experience = [
  {
    source: 'work-azure',
    company: 'Microsoft · Azure',
    period: '2022 – Present',
    description: 'Copilot for Azure: an AI skill for cost management, an agent that guides data migration, and the design system they share.',
    tags: ['Copilot / AI', 'Agentic Design', 'Enterprise UX'],
    viewWork: '/work/azure-storage-mover-s3',
    requestDetails: 'Copilot for Azure'
  },
  {
    source: 'work-history',
    company: 'Jungle Scout',
    period: '2020 – 2022',
    description: "Led Advertising Analytics from 6 interviews and a 216-person survey to a shipped feature, the product's first new one since 2021.",
    tags: ['User Research', 'Data Visualization', 'Analytics UX'],
    viewWork: '/work/advertising-analytics'
  },
  {
    source: 'work-history',
    company: 'Visier',
    period: '2018 – 2019',
    description: 'People analytics: chart controls that kept large data sets honest, and a mobile-first careers site.',
    tags: ['Data Viz', 'Information Architecture', 'B2B SaaS'],
    viewWork: null
  },
]
