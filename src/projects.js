// The projects under "Play + experiment" on the homepage: things made outside
// of client work. Presentational data only, mirroring caseStudies.js.
//
//   slug        key
//   description one short line, Grant's words
//   caseStudy   slug from caseStudies.js; its title links to the write-up
//   linkLabel   the link's words (defaults to the case study's title)
//   comingSoon  a write-up that isn't out yet: its title shows, unlinked
//   shots       optional screenshots shown under it (they link to the case study)
//   visual      'vault-flower': the animated drawing of the LLM vault

export const projects = [
  {
    slug: 'bpm',
    description: 'Multi-group badminton app I created with AI.',
    caseStudy: 'bpm',
    linkLabel: 'Badminton Per Management (BPM)',
    shots: [
      { src: '/work/bpm/home-signup.webp', alt: 'BPM Home: this week’s session, spots left and a Sign up button' },
      { src: '/work/bpm/roster-waitlist.webp', alt: 'BPM roster of twelve players with a waitlist below' },
      { src: '/work/bpm/stats-play.webp', alt: 'BPM Stats: a player’s level, logged games and partners' },
    ],
  },
  {
    slug: 'vault',
    description: 'LLM Knowledge wiki to a personal operating system',
    caseStudy: null,
    comingSoon: 'Design and AI: how is it going?',
    visual: 'vault-flower',
  },
]

export default projects
