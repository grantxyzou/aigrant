// Selected projects — things shipped outside of client work.
// Presentational data only, mirroring caseStudies.js. Rendered as a homepage
// section between "Work experience" and the perspectives CTA (SPEC.md §02).
//
//   name        display title
//   description one short paragraph
//   tags        method/skill tags — rendered as .experience-tag pills
//   url         live URL, or null to render the entry without an outbound link
//   linkLabel   text for the outbound link
//   caseStudy   slug from caseStudies.js, or null when the project stands alone

export const projects = [
  {
    slug: 'bpm',
    name: 'BPM',
    description:
      'A badminton club app I own end to end, built entirely by AI agents from my plans. In weekly use on the web; iOS and Android in beta.',
    tags: ['0→1 Product', 'AI-native Workflow', 'Design Systems'],
    // The app is invite-only, so it links to its case study instead.
    url: null,
    linkLabel: null,
    caseStudy: 'bpm',
  },
]

export default projects
