// Case study content for grantzou.com. The pages render it, and the build also hands it to the Ask chat and the story canvas (scripts/export-knowledge.mjs).
// Presentational data only; no framework coupling. Keyed by URL slug: /work/<slug>.
//
// Section block types (rendered by CaseStudy.jsx):
//   { heading, body: [paragraphs] }            standard prose section
//   Any block may carry `id`: its anchor (/work/<slug>#<id>). The Ask chat's
//   citations link to these, so renaming one means updating api/_lib/sources.js
//   (npm run build checks the two agree).
//   { heading, list: [items] }                  bulleted list
//   { heading, body, list }                     prose + list
//   { callout: { label, body: [paragraphs] } }  highlighted block (the "proud of" moments)
//   { figure: 'caption' }                       image placeholder
//   { figure: 'caption', images: [{ src, alt }] }  real screenshots, side by side
//     (wide: one at the column's width; pair: two side by side; flat: no shadow)
//   { visual: 'name', figure: 'caption' }       a live picture from CaseVisuals.jsx
//
// The top of each page is `highlights` (Grant's proposal board, 2026-12): a
// few { term, text } lines, usually Problem, Reframe and Outcome, in place of
// the old one-paragraph summary. **bold** and _italic_ mark emphasis.

export const caseStudies = {
  'advertising-analytics': {
    slug: 'advertising-analytics',
    accent: 'gold',
    mood: 'hearth',
    navLabel: 'Advertising Analytics',
    title: 'Advertising Analytics',
    subtitle: 'Ad analytics for Amazon sellers using Jungle Scout’s consumer product, Orange.',
    highlights: [
      { term: 'Problem', text: 'Sellers could see how their ads performed but couldn’t tell what to change. The brief already implied a solution before we knew which decisions sellers needed help making.' },
      { term: 'Reframe', text: 'I rewrote the brief around one seller question: _Do I need to change my ad strategy?_ **216 sellers** ranked **7 needs**. Their rankings and the data we could use narrowed the first version to **3 themes**.' },
      { term: 'Outcome', text: 'Advertising Analytics shipped in **Q1 2022**, Orange’s **first new feature since 2021**.' },
    ],
    meta: [
      { label: 'Role', value: 'Design owner · Researcher · Workshop facilitator' },
      { label: 'Company', value: 'Jungle Scout (Orange)' },
      { label: 'Timeline', value: 'Researched & designed 2021 · shipped Q1 2022' },
    ],
    tags: ['Analytics UX', 'Data Visualization', 'User Research', 'E-commerce', 'B2C SaaS'],
    sections: [
      {
        // Redrawn from Grant's interview deck so it can move. Sample figures.
        visual: 'profit-waterfall',
        figure: 'The company profit chart answers the seller’s question: it walks from sales through every cost, ad spend included, to net profit, so the effect of ads on profit is one picture. Sample data.',
      },
      {
        id: 'setup',
        heading: 'The setup',
        body: [
          'In early 2021, Jungle Scout shifted design resources toward Cobalt, its enterprise tool for large brands and agencies. Orange — the consumer product that Amazon sellers actually use day to day — fell behind on feature innovation as a result.',
          'I was given the chance to move to the Orange team. Leaving a team I’d grown to love was hard, but after talking it through with my manager I saw it as a real growth opportunity: a chance to bring my design-process and collaboration experience — plus my own background as an Amazon seller — to a product that badly needed it.',
          'Advertising Analytics became the first net-new feature Orange had shipped since 2021, and I owned it end to end: customer interviews, synthesis, brainstorming workshops, and a clean spec handoff to engineering.',
        ],
      },
      {
        id: 'opportunity',
        heading: 'The opportunity',
        body: [
          'Amazon sellers running Pay-per-click (PPC) campaigns were drowning in performance data with no way to turn it into action. They needed help understanding their advertising metrics and knowing what to do next to get their products to the top of the page.',
          'Jungle Scout Orange offered no solution for this. So I moved into research to understand the opportunity before designing anything.',
        ],
      },
      {
        id: 'research-qualitative',
        heading: 'Research, part I — qualitative',
        body: [
          'Goal: understand what Orange customers actually need from advertising analytics, and where Amazon’s own Campaign Manager falls short for them.',
          'I interviewed 6 Orange customers across a range of selling experience, all actively running Amazon campaigns. Then I ran synthesis sessions with my Product Manager in FigJam, clustering what we heard into themes. What we heard: sellers couldn’t make sense of the advertising metrics in front of them, and they wanted guidance on the moves that would actually lift their placement.',
        ],
      },
      { figure: 'FigJam synthesis board — virtual stickies grouped into themes' },
      {
        id: 'research-quantitative',
        heading: 'Research, part II — quantitative',
        body: [
          'Qualitative research told us what mattered. A quantitative study told us what mattered most.',
          'I built an in-app survey asking customers to rank 7 identified needs. 216 sellers responded (17% drop-off). Combined with a read on what data we already had available, that let us focus v1 on the three highest-value themes:',
        ],
        list: ['Analyze my PPC performance', 'PPC insights', 'Recommend a PPC strategy to learn'],
      },
      {
        id: 'workshop',
        heading: 'The workshop',
        body: [
          'Orange hadn’t had updates in a while, so a net-new feature made a lot of stakeholders eager to weigh in. Rather than fight that, I channeled it: I facilitated a 60-minute online brainstorming workshop built around the validated themes.',
          'I opened with a quick recap of where the opportunity came from and how we’d arrived at the themes, then opened the floor. The ideas came fast. Because everyone had been part of the process, there were no surprises at sign-off.',
        ],
      },
      {
        id: 'design-process',
        heading: 'Design process',
        body: [
          'Personas — I adapted our existing Orange personas to fit the advertising-analytics context using what the research surfaced.',
          'Jobs to be done — one statement kept me honest about what the feature had to do: "As an Orange user, I want to see if there are any changes I need to make to my PPC strategy. I expect the feature to answer all of my yes/no questions and some of my what/why questions."',
          'Data visualization — I took data sets that were foreign to most customers and shaped them into visualizations that answered real business questions. My PM, also an Amazon seller, and I spent a week mapping charts to the questions sellers actually ask. Then I concept-tested them on UserZoom Go with real Amazon sellers.',
        ],
      },
      { figure: 'Data-visualization explorations' },
      {
        id: 'final-design',
        heading: 'The final design',
        body: [
          'A three-tab feature that puts Jungle Scout’s industry expertise to work interpreting each seller’s advertising data:',
        ],
        list: [
          'Overview — company-level ads performance at a glance',
          'Sales Activity — ASIN-level ads performance',
          'Advertising Analytics — campaign-agnostic view of top-performing campaigns, ad groups, and product ads',
        ],
      },
      { figure: 'Final UI — Overview, Sales Activity, Advertising Analytics tabs' },
      {
        callout: {
          label: 'What I took away',
          body: [
            'Pull stakeholders in early and often. Demonstrating research as the project moved along — the workshop especially — meant I never had to dump a mountain of information at final sign-off. Progressive collaboration beats a big reveal.',
            'Challenge the brief; avoid "solution-eering." When this brief arrived with a solution implied, I flagged it to the PM, ran the interviews to validate the real need first, and rewrote the brief to strip out the solution-suggestive language. Solving an unvalidated problem is the expensive mistake.',
          ],
        },
      },
    ],
  },

  'azure-storage-mover-s3': {
    slug: 'azure-storage-mover-s3',
    accent: 'azure',
    mood: 'tide',
    navLabel: 'Azure Storage Mover',
    title: 'Azure Storage Mover',
    subtitle: 'Move files and objects into Azure Storage from on-premises systems, other clouds, or another Azure tenant.',
    highlights: [
      { term: 'Problem', text: 'Customers could migrate their data, but most Copilot migration-advisor sessions ended before customers finished the flow.' },
      { term: 'Reframe', text: 'I organized **11+ data types** around the same **four steps**: check prerequisites, choose a source, choose a target, run the migration.' },
      { term: 'Outcome', text: 'The redesigned flow reached general availability on **October 27, 2026**. Google Cloud Storage, OCI, and additional S3 sources used the same pattern in preview without a new design cycle.' },
    ],
    meta: [
      { label: 'Role', value: 'Product designer, owning the end-to-end data migration flows' },
      { label: 'Product', value: 'Azure Storage Mover' },
    ],
    tags: ['Enterprise UX', 'Agentic Design', 'Cloud Infrastructure', 'Systems Design', 'Copilot / AI'],
    // Only Grant's vetted content (2026-12-02: "I don't want to show content
    // that's not vetted"). Since 2026-12-13 the page follows his proposal
    // board: the highlights above carry the outcome, then the screens and
    // slides. Don't bring back unvetted sections.
    sections: [
      {
        // The portal frame is Grant's screenshot (2026-12-02); card 1 too,
        // cards 2 to 5 are from his Figma file.
        visual: 'get-started',
        figure: 'Get started in the Azure portal: the whole migration path, one step card at a time: the prerequisite first, then source, target, project and migration job.',
      },
      { id: 'one-pattern', heading: 'How one pattern covers 11+ sources' },
      {
        // Grant's slide. The two rows for sources not yet announced are
        // blurred in the image itself, not with CSS.
        figure: 'One matrix decides every flow. Each source type is a row, and its columns say which components that flow needs.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/storage-mover/source-matrix.webp', alt: 'Source type matrix: each source type is a row, with its protocol and whether it needs an appliance, private or public access, a multicloud connector or Key Vault. The last two rows are blurred.' },
        ],
      },
      {
        // The newer portal shell from Grant's file, with each prerequisite card in turn.
        visual: 'prerequisites',
        figure: 'The prerequisite card changes with the source: an appliance for on-premises shares, Key Vault for SMB or S3 credentials, a multicloud connector for AWS, and private network access when the source must stay off the public internet.',
      },
      {
        // Grant's slide, with its working notes taken out.
        figure: 'Most components reuse screens Azure already has; only a few panes are new.',
        wide: true,
        images: [
          { src: '/work/storage-mover/components.webp', alt: 'Each component’s screens in the Azure portal: the appliance picker, private connections, the multicloud connector settings and the Key Vault fields with their picker.' },
        ],
      },
    ],
  },

  'azure-files': {
    slug: 'azure-files',
    accent: 'azure',
    mood: 'tide',
    navLabel: 'Azure Files',
    title: 'Azure Files',
    subtitle: 'Managed file shares in Azure.',
    highlights: [
      { term: 'Problem', text: 'To create a share, customers first had to understand storage accounts. Shares in the same account competed for performance and shared billing and security settings.' },
      { term: 'Reframe', text: 'Customers came to create a share, not an account. I designed the share as its own top-level Azure resource.' },
      { term: 'Outcome', text: 'Customers can set performance and security per share, with Provisioned v2 SSD billing. In a Microsoft demo, provisioning **200 shares** took **about 50 seconds**, compared with **about 12 minutes** using the classic flow.' },
    ],
    meta: [
      { label: 'Role', value: 'Product designer' },
      { label: 'Product', value: 'Azure Files' },
    ],
    sections: [
      {
        figure: 'Before and after in one picture: a classic share lives inside a storage account; the new share is its own Azure resource.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/azure-files/share-resource.webp', alt: 'Classic file share inside a storage account (Microsoft.Storage), beside a file share (preview) as its own Azure resource (Microsoft.FileShares)' },
        ],
      },
      {
        id: 'problem',
        heading: 'The problem',
        body: [
          'Azure Files traditionally shared one resource with Blob Storage: a file share lived inside a storage account. For customers that had three costs:',
        ],
        list: [
          'They had to learn what a storage account is before they could get a share.',
          'Shares in the same account competed for IOPS and capacity.',
          'Billing and security applied to the whole account, not to each share.',
        ],
      },
      {
        id: 'design',
        heading: 'What I designed',
        body: ['I designed the share as its own top-level Azure resource, with:'],
        list: [
          'Performance and security set per share.',
          'Faster provisioning.',
          'Provisioned v2 SSD billing.',
        ],
      },
    ],
  },

  'microsoft-cost-management': {
    slug: 'microsoft-cost-management',
    accent: 'azure',
    mood: 'tide',
    navLabel: 'Microsoft Cost Management',
    title: 'Microsoft Cost Management',
    subtitle: 'Azure’s tool for understanding and managing cloud spend.',
    highlights: [
      { term: 'My work', text: 'I designed the **first version** of the cost skill for Copilot in Azure. In parallel, I was **one of five designers** who brought Azure’s Copilot interaction patterns together and aligned them with Microsoft’s Fluent design system.' },
    ],
    meta: [
      { label: 'Role', value: 'Product design lead' },
      { label: 'Product', value: 'Microsoft Cost Management' },
      { label: 'Timeline', value: '2022 until I joined the Storage team' },
    ],
    sections: [
      {
        // Shapes only: no screens or words from the deck.
        visual: 'copilot-parti',
        figure: 'Early Copilot in Azure, drawn as shapes: the assistant starts as an entry point on the page, becomes a card that floats over it and can be moved, and settles as a sidecar docked beside the work.',
      },
      {
        id: 'scope',
        heading: 'What I owned',
        body: ['During this time I owned design across the cloud cost experiences. Two examples:'],
        list: [
          'FinOps Foundation: promoting a cloud framework to standardize cloud operations.',
          'The first version of the cost skill for Copilot in Azure.',
        ],
      },
      {
        id: 'copilot-patterns',
        heading: 'Copilot patterns',
        body: [
          'While the cost skill was in development, I was also one of five designers who consolidated the Copilot patterns in Azure and aligned them with Fluent.',
        ],
      },
    ],
  },

  bpm: {
    slug: 'bpm',
    accent: 'gold',
    mood: 'dawn',
    navLabel: 'BPM',
    title: 'BPM — a badminton club, run by an app I own end to end',
    subtitle: 'An app I built to run my weekly badminton club.',
    highlights: [
      { term: 'Problem', text: 'Sign-ups lived in a group chat, payments in a spreadsheet, and the waitlist in my head.' },
      { term: 'Reframe', text: 'I designed Home around **three questions**: When and where are we playing? Am I in? What do I owe? Everything else could wait.' },
      { term: 'Outcome', text: 'The club uses the web app every week, with iOS and Android in beta. AI agents write the code from my plans; **about 7,500 automated tests** guard changes across **about 720 merged pull requests**.' },
    ],
    meta: [
      { label: 'Role', value: 'Founder · product designer · product owner' },
      { label: 'Platforms', value: 'Web app · iOS and Android in beta testing · English and 简体中文' },
      { label: 'Build', value: 'My plans, specs and design rules · all code written by AI agents (Claude Code)' },
      { label: 'Timeline', value: '2026 – ongoing, used every week' },
    ],
    tags: ['0→1 Product', 'Product Strategy', 'AI-native Workflow', 'Design Systems', 'Consumer App'],
    // The product's own site, at the top of the page (Grant, 2026-12-04:
    // "create a visual to get people click on it and link to Motioncraft-bpm").
    // The loop, its poster and the headline are the marketing site's own
    // (bpm-marketing: public/media/hero-loop.*, the home page's h1).
    site: {
      href: 'https://www.motioncraft-bpm.com',
      domain: 'motioncraft-bpm.com',
      kicker: 'See it live',
      headline: 'Your weekly session, without the group‑chat admin.',
      cta: 'Visit the BPM site',
      poster: '/work/bpm/hero-poster.webp',
      sources: [
        { src: '/work/bpm/hero-loop.webm', type: 'video/webm' },
        { src: '/work/bpm/hero-loop.mp4', type: 'video/mp4' },
      ],
    },
    sections: [
      {
        id: 'problem',
        heading: 'The problem',
        body: [
          'A casual club runs on a weekly loop: open sign-ups, cap the courts, keep a waitlist, play, split the cost, chase who has not paid. In most clubs, mine included, that loop lives in a group chat and a spreadsheet, and the organiser carries the rest in their head.',
          'So the Home screen answers the only three questions people open the app for: when and where, am I in, and what do I owe. Everything else in BPM is in service of those three, or it waits.',
        ],
      },
      {
        figure: 'Home, the roster with its waitlist, and a player’s balance. Demo data.',
        images: [
          { src: '/work/bpm/home-signup.webp', alt: 'BPM Home screen with the session’s place and time, spots left and a Sign up button' },
          { src: '/work/bpm/roster-waitlist.webp', alt: 'Numbered roster of twelve players with a two-person waitlist below' },
          { src: '/work/bpm/balance.webp', alt: 'A player’s balance card showing $15 owed and an I’ve sent it button' },
        ],
      },
      {
        id: 'running-it',
        heading: 'Running it like a product, not a side project',
        body: [
          'Owning something alone makes it easy to build whatever is fun next. I put guardrails on myself that I would expect from a good product team:',
        ],
        list: [
          'A written north star and a list of non-goals. "Generic court booking platform" and "multi-sport app" are written down as drift, so I can say no to them quickly.',
          'A change rule: every piece of work has to name the goal it serves, or it becomes a parked issue instead of a branch.',
          'Kill criteria written before building. The engagement slice would be cut if fewer than 40% of early users came back to it more than once and fewer than 30% logged a game.',
          'A plan document written first for every feature: the problem in the player’s own words, the kill criterion, the non-goals. Then the design, then the code, then the changelog.',
        ],
      },
      {
        id: 'kudos',
        heading: 'A small story: "kudos goes away with the session too fast"',
        body: [
          'Players can send kudos to people they played with. Two pieces of feedback came in: "kudos goes away with the session too fast", and "how do I give kudos to other people?" The second one stung, because my own answer to it was wrong.',
          'The rule was "you can thank someone who is on this week’s roster". But I advance the session to next week a few minutes after play ends, so the people you had just played with stopped being eligible almost at once. On top of that, the kudos card hid itself when there was nobody to thank, so nobody could see the rule at all.',
          'The fix had two halves. Eligibility became "anyone you shared a roster with in your last eight sessions", owned by one shared function so the screen and the server can never disagree about it. And the card is never allowed to vanish: it always shows loading, empty, error or ready, so a person can see why they can or can’t do something.',
        ],
      },
      {
        id: 'honest-state',
        callout: {
          label: 'The thread through all my work: honest state',
          body: [
            'In my enterprise work on cloud migration, "the job ran" must never be read as "the data is verified". BPM is the same principle with nobody else to blame:',
            'A screen that failed to load must never look like a screen with nothing in it. An outage once looked exactly like "no data", so now every card tells the two apart, and the server answers a failed read with an error rather than an empty list.',
            'A quote is not a bill. A restring shows its exact price from the start, but it joins your balance only once it is really owed. A metric without enough data shows "—", never 0. And "I don’t know yet" is never shown as "no".',
          ],
        },
      },
      {
        figure: 'The strings in stock as a map, and the organiser’s club metrics: totals only, nobody’s activity listed. Demo data.',
        images: [
          { src: '/work/bpm/stringing-map.webp', alt: 'Stringing screen placing the strings in stock on a map of durability against repulsion' },
          { src: '/work/bpm/admin-metrics.webp', alt: 'Organiser Metrics page with active members and how full each of the last sessions got' },
        ],
      },
      {
        id: 'what-not-to-measure',
        heading: 'Choosing what not to measure',
        body: [
          'The first Stats tab counted attendance and streaks. I deleted all of it. A casual player who missed three weeks does not need a broken streak telling them so. Stats now measures you against your own past, and comparing yourself with the club is opt-in, asked once, and private by default.',
          'That was a product decision, not a backlog item, and I wrote it down so the AI-written weekly greeting is never even given attendance counts. That way it can’t bring the guilt back in.',
        ],
      },
      {
        figure: 'Stats measured against yourself, an organiser’s bill, and creating a second club. Demo data.',
        images: [
          { src: '/work/bpm/stats-play.webp', alt: 'Stats screen showing level 3.1 of 5, one logged game and a who-you-play-with card' },
          { src: '/work/bpm/admin-send-the-bill.webp', alt: 'Organiser console with the next session, sign-up count, deadline and payments' },
          { src: '/work/bpm/create-club.webp', alt: 'Create a group screen asking for a group name and your name in this group' },
        ],
      },
      {
        id: 'many-clubs',
        heading: 'From one club to many, without breaking the first',
        body: [
          'To get ready for the app stores, BPM had to serve more than my club. I chose "one account, many clubs": a person is one account, and their role and display name belong to each club separately, because the same Lin can be an organiser in one club and a player in another.',
          'I phased it so it could always be rolled back with one setting, migrated the existing club in place without changing a single record id, and made sign-up invite-only with one-time links. The rule I designed around: a name only means something inside a club.',
        ],
      },
      {
        id: 'ai-build',
        heading: 'How I use AI to build it',
        body: [
          'I don’t write code. I write the plan, the design decisions and the rules, and AI coding agents implement them. The craft moved up a level: what I am really designing is the system that keeps a fast-moving AI build honest.',
        ],
        list: [
          'The design system enforces itself. Corner radii, the spacing scale, type sizes, sheet sizes and loading skeletons are checked by automated tests, so drift fails the build instead of waiting for a design review.',
          'The project memory is a living document of decisions and the bugs behind them, so each new agent session starts from what the last one learned.',
          'An AI review bot reviews every pull request against written review rules, and no change reaches production without passing the full test suite. About 7,500 automated tests guard about 720 merged pull requests.',
          'AI is also in the product: a weekly read of your game, a plain-language verdict on how your racket fits you, and an organiser’s announcement tidied up before it goes out.',
        ],
      },
      {
        id: 'now',
        heading: 'Where it is now',
        body: [
          'In the first twelve days of first-party usage tracking, 19 members opened the app 210 times and moved between tabs 809 times. Next is the real test of multi-club: a second club running a full session from sign-up to settled bill.',
          'BPM is my proof that the principle I bring to enterprise work holds when I also own the strategy, the trade-offs and the consequences. It is also where I learned what a designer can do when AI does the building.',
        ],
      },
      { liveStats: 'bpm' },
    ],
  },
}

export default caseStudies
