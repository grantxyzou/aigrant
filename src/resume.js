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
// the degree's concentration, the achievements). Still unconfirmed and left
// out: tools and a location. His phone number is on the 2020 resume and
// deliberately not here: this page is public.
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
    { label: 'github.com/grantxyzou', href: 'https://github.com/grantxyzou' },
  ],
  about: intro.text,
  experience: [
    {
      // The title on record (Grant, 2026-11-30: "Product designer 2"), with the
      // lead role beside it (Grant picked this form on 2026-12-02).
      title: 'Product Designer II · Design lead, Cost Management',
      where: `Microsoft · Azure, ${job('Microsoft · Azure').period}`,
      paragraphs: [
        [work('Azure Storage Mover', 'azure-storage-mover-s3'), '. Own the end-to-end data migration flows, turning 13 data types into one scalable pattern. Funnel research found that most Copilot migration-advisor sessions didn’t finish, so I redesigned the flow around one four-step model: prerequisites, source, target, run. It reached GA in the October 27, 2026 release, and the two migration types that followed, Files-to-Files and cross-tenant, shipped two months ahead of schedule.'],
        [work('Azure Files', 'azure-files'), '. Designed the file share as its own top-level Azure resource, where it used to live inside a storage account, with performance and security set per share, faster provisioning and Provisioned v2 SSD billing.'],
        [work('Microsoft Cost Management', 'microsoft-cost-management'), '. Product design lead from 2022 until joining the Storage team. Owned design across cloud cost experiences, designed the first version of the cost skill for Copilot in Azure, and was one of five designers who consolidated Copilot patterns in Azure and aligned them with Fluent.'],
      ],
    },
    {
      // Grant, 2026-12-02: "Product designer 2".
      title: 'Product Designer II',
      where: `Jungle Scout, ${job('Jungle Scout').period}`,
      paragraphs: [
        [work('Advertising Analytics', 'advertising-analytics'), '. Owned it end to end: customer interviews, synthesis, workshops and the spec handed to engineering. It shipped in Q1 2022 as the consumer product’s first net-new feature since 2021. Interviewed 6 customers, then ran an in-app survey that 216 sellers answered, ranking 7 needs, to focus the first version on the three themes that mattered most. Facilitated a 60-minute workshop around the validated themes and concept-tested the data visualizations with Amazon sellers.'],
      ],
    },
    {
      // Title and dates from Grant's 2020 resume. Kept light on purpose (Grant,
      // 2026-12-02): an intern and a first level, so the line is what he got
      // from it (mentorship, collaboration, friends) and what he worked on.
      title: 'User Experience Designer I',
      where: 'Visier, May 2018 – December 2019 (intern until December 2018)',
      paragraphs: [
        ['People analytics, and where I learned the craft. Senior designers mentored me while I worked with product and engineering on data visualization and resilience, and the team became friends for life.'],
      ],
    },
  ],
  projects: [
    {
      title: 'Founder + Product Owner – BPM',
      where: '2026 – ongoing',
      paragraphs: [
        [work('BPM', 'bpm'), ' is a badminton club app in weekly use on the web, with iOS and Android in beta: sign-ups, waitlists, cost splitting, stringing, stats and multi-club support. I own every decision in it and write no code: AI coding agents build it from my written plans, specs and design rules. Roughly 5,400 automated tests guard about 720 merged pull requests, and an AI review bot reads every one against written review rules.'],
      ],
    },
  ],
  education: [
    {
      title: 'Bachelor of Arts – Interactive Arts & Technology',
      // "Design Concentration" is from the 2020 resume. The year is the one in
      // facts.json; the 2020 resume gives September 2013 – April 2018 (asked).
      where: 'Design Concentration | 2019',
      note: 'Simon Fraser University',
    },
  ],
  // From the 2020 resume. Its swim-school entry is left off a design resume.
  achievements: [
    { title: 'SFU FCAT Dean’s Honour Roll (GPA 3.50)', where: 'Spring 2017 | with full course load' },
    { title: 'Seattle Design Charrette – Mentor', where: 'Spring 2018' },
    { title: 'Seattle Design Charrette – 2nd place', where: 'Fall 2014' },
  ],
  // The first six are from the 2020 resume (its tools, Sketch and Adobe, are
  // six years old and left off). The last two name work shown on this site.
  skills: [
    'User Experience Design',
    'Interaction Design',
    'Visual Design',
    'User Research',
    'Usability Testing',
    'Wireframing',
    'AI Experience Design',
    'Design Systems',
  ],
}

export const RESUME_PDF = '/Grant-Zou-Resume.pdf'

export default resume
