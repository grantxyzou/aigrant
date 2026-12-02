// The projects under "AI fun times" on the homepage — things shipped outside of client work.
// Presentational data only, mirroring caseStudies.js. Rendered as a homepage
// section between "Work experience" and the perspectives CTA (SPEC.md §02).
//
//   name        display title
//   description one short paragraph
//   url         live URL, or null to render the entry without an outbound link
//   linkLabel   text for the outbound link
//   caseStudy   slug from caseStudies.js, or null when the project stands alone
//   shots       optional screenshots shown on the card (they link to the case study)

export const projects = [
  {
    slug: 'bpm',
    name: 'BPM',
    description:
      'A badminton club app I own end to end. I don’t write the code: AI agents build it from my plans. My club uses it every week on the web, and iOS and Android are in beta.',
    // The app is invite-only, so it links to its case study instead.
    url: null,
    linkLabel: null,
    caseStudy: 'bpm',
    shots: [
      { src: '/work/bpm/home-signup.webp', alt: 'BPM Home: this week’s session, spots left and a Sign up button' },
      { src: '/work/bpm/roster-waitlist.webp', alt: 'BPM roster of twelve players with a waitlist below' },
      { src: '/work/bpm/stats-play.webp', alt: 'BPM Stats: a player’s level, logged games and partners' },
    ],
  },
]

export default projects
