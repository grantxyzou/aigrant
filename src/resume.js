// Grant's resume: the page at /resume and the PDF it offers
// (public/Grant-Zou-Resume.pdf, made from this page by `npm run resume:pdf`).
//
// The layout follows the resume Grant has used since 2020 (handed over on
// 2026-12-02): name and contact across the top, work on the left, and a
// narrower right column for about, education, achievements and skills.
//
// Every line restates something a published page already says
// (src/profile.js, src/caseStudies.js), a fact Grant confirmed
// (api/_lib/facts.json), or his own 2020 resume (the Visier title and dates,
// the degree). Grant rewrote it on the canvas on 2026-12-02 ("Resume ·
// editable design") and this is that version. His phone number stays off on
// purpose: this page and its PDF are public.
//
// A paragraph is a list of pieces: plain text, or { text, href } where the
// product's name links to its write-up (a full address, so the link also
// works from the PDF).
//
// Change anything here and the PDF is out of date: `npm run build` fails until
// `npm run resume:pdf` has been run again (scripts/check-resume-pdf.mjs).
import { intro, experience } from './profile.js'
import { CONTACT_EMAIL } from './config.js'

const job = (company) => experience.find((e) => e.company === company)
const SITE = 'https://www.grantzou.com'
const work = (text, slug) => ({ text, href: `${SITE}/work/${slug}` })

export const resume = {
  name: 'Grant Zou',
  title: 'Product designer',
  contact: [
    { label: 'www.grantzou.com', href: SITE },
    { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    { label: 'linkedin.com/in/grantxyzou', href: 'https://www.linkedin.com/in/grantxyzou' },
  ],
  about: intro.text,
  experience: [
    {
      // The title on record (Grant, 2026-11-30: "Product designer 2"), with the
      // lead role beside it (Grant's canvas, 2026-12-02).
      title: 'Product Designer II · Design lead',
      where: `Microsoft · Azure, ${job('Microsoft · Azure').period}`,
      paragraphs: [
        [work('Azure Storage Mover', 'azure-storage-mover-s3'), '. Own the end-to-end data migration flows, turning 13 data types into one scalable pattern. The redesign became a pattern and reached GA in Oct 2026. The next two migration types, Files-to-Files and cross-tenant, shipped two months early because of it.'],
        [work('Azure Files', 'azure-files'), '. Designed the file share as its own top-level Azure resource, where it used to live inside a storage account, with performance and security set per share, faster provisioning and a clearer billing model.'],
        [work('Microsoft Cost Management', 'microsoft-cost-management'), '. Product design lead from 2022 until joining the Storage team. Owned design across cloud cost experiences, designed the first version of the cost skill for Copilot in Azure, and was one of five designers who consolidated Copilot patterns in Azure and aligned them with Microsoft Fluent.'],
      ],
    },
    {
      // Grant, 2026-12-02: "Product designer 2".
      title: 'Product Designer II',
      where: `Jungle Scout, ${job('Jungle Scout').period}`,
      paragraphs: [
        [work('Advertising Analytics', 'advertising-analytics'), '. A feature I proposed and led end to end: customer interviews, synthesis, workshops, design and spec handoff. Shipped in Q1 2022 as the consumer product’s first net-new feature since 2021. Interviewed 6 customers, then ran an in-app survey that 216 sellers answered, ranking 7 needs, to focus the first version on the three themes that mattered most. Then concept-tested the data visualizations with Amazon sellers.'],
      ],
    },
    {
      // Title and dates from Grant's 2020 resume. Kept light on purpose: an
      // intern and a first level.
      title: 'User Experience Designer I',
      where: 'Visier, May 2018 – December 2019 (intern until December 2018)',
      paragraphs: [
        ['People analytics, where I met people I still value and learned the foundations of design.'],
      ],
    },
  ],
  projects: [
    {
      title: 'Founder + Product Owner – BPM',
      where: '2026 – ongoing',
      paragraphs: [
        [work('BPM', 'bpm'), ' is a badminton club app in weekly use on the web, with iOS and Android in beta: sign-ups, waitlists, cost splitting, stringing, stats and multi-club support. I own every decision in it and write no code: AI coding agents build it from my written plans, specs and design rules. About 7,500 automated tests guard about 720 merged pull requests, and an AI review bot reads every one against written review rules.'],
      ],
    },
  ],
  education: [
    // Grant's canvas, 2026-12-02. The year is the one in facts.json.
    { title: 'Simon Fraser University', where: 'BA, Interactive Arts and Technology · 2019' },
  ],
  // Grant, 2026-12-02: the Azure award, given twice. It replaces the student
  // awards from the 2020 resume.
  achievements: [
    { title: 'Azure X Award', where: '2022 and 2024' },
  ],
  // Grant's list (canvas, 2026-12-02). "Copilot (all 300+ of them)" is his
  // joke: Microsoft has a lot of Copilots. Shown in two columns, read in
  // pairs (left, right): each long item sits beside a short one so both
  // fit on one line (Resume.css).
  skills: [
    'Product design', 'UX/UI',
    'Prototyping and workshops', 'Visual design',
    'AI patterns and guidelines', 'User research',
    'Cloud infrastructure', 'Usability testing',
    'Copilot (all 300+ of them)', 'Design systems',
    'Claude Code', 'VS Code',
    'Git',
  ],
}

export const RESUME_PDF = '/Grant-Zou-Resume.pdf'

export default resume
