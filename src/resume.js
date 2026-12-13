// Grant's resume: the Home page (/) and the PDF it offers
// (public/Grant-Zou-Resume.pdf, made from that page by `npm run resume:pdf`).
// Home has been the resume since 2026-12-13 (Grant: "Home becomes the resume").
// On screen it leaves out what the page around it already shows (the name,
// the contact lines) and lists the tools instead of the skills; the PDF keeps
// all of them (the print rules in Resume.css).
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
import { intro } from './profile.js'
import { CONTACT_EMAIL } from './config.js'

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
      where: 'Microsoft · Azure, 2022 – Present',
      // The chat cites this entry as [[work-azure]] (api/_lib/sources.js).
      source: 'work-azure',
      paragraphs: [
        [work('Azure Storage Mover', 'azure-storage-mover-s3'), '. Own the end-to-end data migration flows, turning 11+ data types into one scalable pattern. It reached GA in Oct 2026, and new sources (Google Cloud Storage, OCI, more S3) launched on it without a new design cycle.'],
        [work('Azure Files', 'azure-files'), '. Designed the file share as its own top-level Azure resource, where it used to live inside a storage account, with performance and security set per share, faster provisioning and a clearer billing model.'],
        [work('Microsoft Cost Management', 'microsoft-cost-management'), '. Product design lead from 2022 until joining the Storage team. Owned design across cloud cost experiences, designed the first version of the cost skill for Copilot in Azure, and was one of five designers who consolidated Copilot patterns in Azure and aligned them with Microsoft Fluent.'],
      ],
    },
    {
      // Grant, 2026-12-02: "Product designer 2".
      title: 'Product Designer II',
      where: 'Jungle Scout, 2020 – 2022',
      source: 'work-history',
      paragraphs: [
        [work('Advertising Analytics', 'advertising-analytics'), '. A feature I proposed and led end to end: customer interviews, synthesis, workshops, design and spec handoff. Shipped in Q1 2022 as the consumer product’s first net-new feature since 2021. Interviewed 6 customers, then ran an in-app survey that 216 sellers answered, ranking 7 needs, to focus the first version on the three themes that mattered most. Then concept-tested the data visualizations with Amazon sellers.'],
      ],
    },
    {
      // Title and dates from Grant's 2020 resume. Kept light on purpose: an
      // intern and a first level.
      title: 'User Experience Designer I',
      where: 'Visier, May 2018 – December 2019 (intern until December 2018)',
      source: 'work-history',
      paragraphs: [
        ['People analytics, where I met people I still value and learned the foundations of design.'],
      ],
    },
  ],
  projects: [
    {
      title: 'Founder + Product Owner (sole proprietor)',
      where: '2026 – ongoing',
      paragraphs: [
        [work('BPM', 'bpm'), ' is a badminton club app in weekly use on the web, with iOS and Android in beta: sign-ups, waitlists, cost splitting, stringing, stats and multi-club support. I own every decision in it and write no code: AI coding agents build it from my written plans, specs and design rules. About 7,500 automated tests guard about 720 merged pull requests, and an AI review bot reads every one against written review rules.'],
      ],
      // On screen only: three of the app's screens, linking to its write-up.
      shots: {
        href: '/work/bpm',
        images: [
          { src: '/work/bpm/home-signup.webp', alt: 'BPM Home: this week’s session, spots left and a Sign up button' },
          { src: '/work/bpm/roster-waitlist.webp', alt: 'BPM roster of twelve players with a waitlist below' },
          { src: '/work/bpm/stats-play.webp', alt: 'BPM Stats: a player’s level, logged games and partners' },
        ],
      },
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
  // Grant's list and order (canvas, 2026-12-02), shown in two columns and
  // read in pairs, left then right, as on his board (Resume.css).
  skills: [
    'Product design', 'UX/UI',
    'Visual design', 'User research',
    'Usability testing', 'Design systems',
    'Cloud infrastructure', 'Prototyping and workshops',
    'Claude Code', 'AI patterns and guidelines',
    'VS Code', 'Git versioning',
  ],
  // On screen, in place of the skills (Grant, 2026-12-13, on the canvas: is a
  // skills list "still relevant" in 2026?). The PDF keeps the skills for the
  // scanners that read resumes.
  tools: 'Claude Code, VS Code and Git. BPM is built with them.',
}

export const RESUME_PDF = '/Grant-Zou-Resume.pdf'

export default resume
