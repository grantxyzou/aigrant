// Grant's resume: the page at /resume and the PDF it offers
// (public/Grant-Zou-Resume.pdf, made from this page by `npm run resume:pdf`).
//
// Every line here restates something a published page already says
// (src/profile.js, src/caseStudies.js) or a fact Grant confirmed
// (api/_lib/facts.json). Nothing new is claimed here: the Jungle Scout and
// Visier job titles, tools and a location are left out until Grant confirms them.
//
// Change anything here and the PDF is out of date: `npm run build` fails until
// `npm run resume:pdf` has been run again (scripts/check-resume-pdf.mjs).
import { intro, experience } from './profile.js'
import { CONTACT_EMAIL } from './config.js'

const job = (company) => experience.find((e) => e.company === company)

export const resume = {
  name: 'Grant Zou',
  title: 'Product designer',
  contact: [
    { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    { label: 'grantzou.com', href: 'https://www.grantzou.com' },
    { label: 'linkedin.com/in/grantxyzou', href: 'https://www.linkedin.com/in/grantxyzou' },
    { label: 'github.com/grantxyzou', href: 'https://github.com/grantxyzou' },
  ],
  summary: intro.text,
  experience: [
    {
      company: 'Microsoft · Azure',
      // The title on record (Grant, 2026-11-30: "Product designer 2").
      role: 'Product Designer II',
      period: job('Microsoft · Azure').period,
      points: [
        'Own the end-to-end data migration flows in Azure Storage Mover, turning 13 data types into one scalable pattern. Funnel research found that most Copilot migration-advisor sessions didn’t finish, so I redesigned the flow around one four-step model: prerequisites, source, target, run.',
        'The redesigned migration UX reached GA in the October 27, 2026 release. The two migration types that followed, Files-to-Files and cross-tenant, shipped two months ahead of schedule.',
        'Azure Files: designed the file share as its own top-level Azure resource, where it used to live inside a storage account, with performance and security set per share, faster provisioning and Provisioned v2 SSD billing.',
        'Product design lead for Microsoft Cost Management, from 2022 until joining the Storage team: owned design across cloud cost experiences, designed the first version of the cost skill for Copilot in Azure, and was one of five designers who consolidated Copilot patterns in Azure and aligned them with Fluent.',
      ],
      links: [
        { label: 'Case study: Azure Storage Mover', href: '/work/azure-storage-mover-s3' },
        { label: 'Case study: Azure Files', href: '/work/azure-files' },
        { label: 'Case study: Microsoft Cost Management', href: '/work/microsoft-cost-management' },
      ],
    },
    {
      company: 'Jungle Scout',
      period: job('Jungle Scout').period,
      points: [
        'Owned Advertising Analytics end to end: customer interviews, synthesis, workshops and the spec handed to engineering. It shipped in Q1 2022 as the consumer product’s first net-new feature since 2021.',
        'Interviewed 6 customers, then ran an in-app survey that 216 sellers answered, ranking 7 needs, to focus the first version on the three themes that mattered most.',
        'Facilitated a 60-minute workshop that turned stakeholder interest into ideas around the validated themes, and concept-tested the data visualizations with Amazon sellers.',
      ],
      links: [{ label: 'Case study: Advertising Analytics', href: '/work/advertising-analytics' }],
    },
    {
      company: 'Visier',
      period: job('Visier').period,
      points: [
        'People analytics: chart controls that kept large data sets honest, and a mobile-first careers site.',
      ],
    },
  ],
  projects: [
    {
      company: 'BPM',
      role: 'Founder · product designer · product owner',
      period: '2026 – ongoing',
      points: [
        'A badminton club app in weekly use on the web, with iOS and Android in beta: sign-ups, waitlists, cost splitting, stringing, stats and multi-club support.',
        'I own every decision in it and write no code: AI coding agents build it from my written plans, specs and design rules.',
        'Roughly 5,400 automated tests guard about 720 merged pull requests, and an AI review bot reads every one against written review rules.',
        'Designed "one account, many clubs" and migrated the first club in place, without changing a single record id.',
      ],
      links: [{ label: 'Case study: BPM', href: '/work/bpm' }],
    },
  ],
  education: [
    {
      company: 'Simon Fraser University',
      role: 'Bachelor of Arts, Interactive Arts and Technology',
      period: '2019',
    },
  ],
}

export const RESUME_PDF = '/Grant-Zou-Resume.pdf'

export default resume
