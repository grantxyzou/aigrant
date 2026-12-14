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
//
// `skill` ({ label, line }) is how the end of every other case study shows
// this one: the skill it demonstrates, and one line on where.
//
// `tabLabel` is the page's short name for the menu's third tab, the one that
// buds out beside Home and About while this case study is open.

export const caseStudies = {
  'advertising-analytics': {
    slug: 'advertising-analytics',
    skill: { label: 'Research that reshapes the brief', line: 'Interviews and a survey of 216 sellers turned an implied solution into the three needs worth building.' },
    accent: 'gold',
    mood: 'hearth',
    navLabel: 'Advertising Analytics',
    tabLabel: 'Ad Analytics',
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
      { label: 'Timeline', value: 'Researched & designed Nov 2021 – Feb 2022 · shipped Q1 2022' },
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
          'Advertising Analytics became the first net-new feature Orange had shipped since 2021, and I owned the design end to end, from November 2021 to February 2022: customer interviews, synthesis, brainstorming workshops, and a clean spec handoff to engineering. I worked with a product manager, a content strategist, engineers, a group PM and customer success.',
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
          'I interviewed 6 Orange customers across a range of selling experience, all actively running Amazon campaigns. What they said validated the brief’s problem, if not its solution:',
        ],
        list: [
          '“If I could hire someone to help me do this part of my business I would. Amazon PPC is definitely the one place where I overspend.”',
          '“Amazon campaign features are really difficult to maneuver and to understand.”',
          '“Didn’t expect ads to spend that much.”',
        ],
      },
      {
        id: 'synthesis',
        heading: 'Synthesis',
        body: [
          'I ran synthesis sessions with my product manager in FigJam, first grouping notes by interview and then regrouping them by theme. Two needs kept coming back: sellers couldn’t make sense of the advertising metrics in front of them, and they wanted guidance on the moves that would actually lift their placement.',
        ],
      },
      {
        figure: 'The same interview notes before synthesis, grouped by interview, and after, regrouped into themes.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/advertising-analytics/synthesis.webp', alt: 'Two FigJam boards of sticky notes, labelled Before and After: the first in columns by interview, the second regrouped under colour-coded theme headers' },
        ],
      },
      {
        id: 'research-quantitative',
        heading: 'Research, part II — quantitative',
        body: [
          'Qualitative research told us what mattered. A quantitative study told us what mattered most.',
          'I built an in-app survey asking customers to rank 7 identified needs. 216 sellers responded (17% drop-off). "Analyzing my PPC performance" came out on top by a wide margin. Combined with a read on what data we already had available, that let us focus v1 on the three highest-value themes:',
        ],
        list: ['Analyze my PPC performance', 'PPC insights', 'Recommend a PPC strategy to learn'],
      },
      {
        id: 'workshop',
        heading: 'The workshop',
        body: [
          'Orange hadn’t had updates in a while, so a net-new feature made a lot of stakeholders eager to weigh in. Rather than fight that, I channeled it: I facilitated a 60-minute online brainstorming workshop built around the validated themes, with product and design leadership, engineering leads, customer success and marketing in the room.',
          'I opened with a quick recap of where the opportunity came from and how we’d arrived at the themes, then opened the floor. The ideas came fast. Afterwards the PM, engineering and I sorted every idea by theme and by engineering difficulty, which gave us a clear order for exploring the first version and a ballpark sense of what was feasible. Because everyone had been part of the process, there were no surprises at sign-off.',
        ],
      },
      {
        figure: 'Every workshop idea placed by theme (columns) and engineering difficulty (rows): low, high, or out of scope.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/advertising-analytics/prioritization.webp', alt: 'Prioritization matrix on a yellow board: sticky notes under four theme headers, sorted into rows for low engineering difficulty, high difficulty and out of scope' },
        ],
      },
      {
        id: 'design-process',
        heading: 'Design process',
        body: [
          'Personas — I adapted our existing Orange personas to fit the advertising-analytics context using what the research surfaced: a beginner seller who knows ads matter but not why they cost so much, and an experienced seller who wants to see where they make or bleed money so they can move their budget.',
          'Jobs to be done — one statement kept me honest about what the feature had to do: "As an Orange user, I want to see if there are any changes I need to make to my PPC strategy. I expect the feature to answer all of my yes/no questions and some of my what/why questions."',
          'Staying on the same page — with my PM and content strategist I kept one spreadsheet that mapped every seller question to the component, metrics and minimum data range that would answer it, so design, copy and engineering always worked from the same list.',
          'Data visualization — I took data sets that were foreign to most customers and shaped them into visualizations that answered real business questions. My PM, also an Amazon seller, and I spent a week mapping charts to the questions sellers actually ask, exploring several options for each, then concept-tested them on UserZoom Go with real Amazon sellers.',
        ],
        list: [
          'Metric cards reuse existing components, so a seller can scan impressions, clicks, sales, ACoS and TACoS at a glance.',
          'A waterfall chart shows money moving step by step: revenue up, each cost down, net profit at the end.',
          'A stacked bar chart splits total sales into ad sales and organic sales over time.',
        ],
      },
      {
        figure: 'Data-visualization explorations: several options for each seller question before one was chosen.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/advertising-analytics/explorations.webp', alt: 'A row of exploration frames with metric cards, tables, waterfall, bar and scatter chart options' },
        ],
      },
      {
        id: 'usability',
        heading: 'An unexpected finding',
        body: [
          'Usability testing turned up one chart that didn’t work. A scatter plot of ad spend against sales was meant to show whether ads pay off. Participants took longer on it than on anything else, and they worried their own data wouldn’t look like the prototype. They were right: a seller’s real numbers made a loose cloud of dots, not the tidy trend the mockup promised.',
          'So I replaced it with a line chart over time: advertising cost against the one metric the seller picks, total sales, ACoS or TACoS. It answers the same question with data that reads the same whether it is tidy or messy.',
        ],
      },
      {
        figure: 'Expectation, then reality: the scatter plot with prototype data, and with data shaped like a real seller’s.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/advertising-analytics/scatter-test.webp', alt: 'Two scatter plots of ad spend against sales. In the first, labelled Expectation, the dots follow a trend line; in the second, labelled Reality, they scatter far from it' },
        ],
      },
      {
        figure: 'The replacement: advertising cost and total sales over the same days, with ACoS or TACoS one click away.',
        wide: true,
        images: [
          { src: '/work/advertising-analytics/cost-vs-sales.webp', alt: 'Line chart titled Impact of your advertising costs vs. metrics, with total sales and ad cost over six days and options for total sales, ACoS and TACoS' },
        ],
      },
      {
        id: 'final-design',
        heading: 'The final design',
        body: [
          'A three-tab feature that puts Jungle Scout’s industry expertise to work interpreting each seller’s advertising data:',
        ],
        list: [
          'Overview — company-level ads performance at a glance',
          'Sales Activity — ASIN-level ads performance',
          'Advertising Performance — campaign-agnostic view of top-performing campaigns, ad groups, keywords and product ads',
        ],
      },
      {
        figure: 'Overview: metric cards the seller can add to, the company profit waterfall, total sales split into ad and organic, and top products by ad sales. Sample data.',
        wide: true,
        images: [
          { src: '/work/advertising-analytics/overview.webp', alt: 'Advertising Analytics Overview tab with metric cards for impressions, clicks and attributed ad sales, a company profit waterfall, a total sales breakdown bar chart and a list of top products by ad sales' },
        ],
      },
      {
        figure: 'Sales Activity drills down to one product; Advertising Performance ranks campaigns and keywords in one place. Sample data.',
        pair: true,
        images: [
          { src: '/work/advertising-analytics/sales-activity.webp', alt: 'Sales Activity tab with a product picker, a net profit waterfall for that product and an ad spend chart' },
          { src: '/work/advertising-analytics/advertising-performance.webp', alt: 'Advertising Performance tab with sortable tables of campaigns and keywords, showing status, clicks, spend, sales, ACoS, ROAS and CPC' },
        ],
      },
      {
        id: 'handoff',
        heading: 'Handing it to engineering',
        body: [
          'Charts break in the corners, so the spec covered them: what a tooltip shows on hover, what a chart looks like when every value is zero, its loading state, and how bars group when a date range ends partway through a week or month. I also tested the chart palette against protanopia, deuteranopia and tritanopia simulations so no two series could be confused.',
          'Before launch we agreed how to judge it, using Google’s HEART framework: satisfaction from an in-product survey, engagement from which sections sellers found insightful and time on the feature, adoption from sellers connecting their Amazon ad data, retention from return visits, and task success from session recordings showing whether sellers used it as intended.',
        ],
      },
      {
        figure: 'The spec’s edge cases: what a chart shows on hover, at zero, while loading, and for a partial week or month.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/advertising-analytics/states.webp', alt: 'Chart states from the spec: a tooltip on hover, an all-zero chart, a loading state, and a grid of bar groupings for partial date ranges' },
        ],
      },
      {
        figure: 'The chart palette, then the same colours under protanopia, deuteranopia and tritanopia simulations.',
        wide: true,
        flat: true,
        images: [
          { src: '/work/advertising-analytics/colour-test.webp', alt: 'Ten chart colours as swatches, then the same colours under protanopia, deuteranopia and tritanopia simulations' },
        ],
      },
      {
        callout: {
          label: 'What I took away',
          body: [
            'Pull stakeholders in early and often. Demonstrating research as the project moved along — the workshop especially — meant I never had to dump a mountain of information at final sign-off. Progressive collaboration beats a big reveal.',
            'Challenge the brief; avoid "solution-eering." When this brief arrived with a solution implied, I flagged it to the PM, ran the interviews to validate the real need first, and rewrote the brief to strip out the solution-suggestive language. Solving an unvalidated problem is the expensive mistake.',
            'If I did it again, I would test every chart with real data from the start, work with a design technologist, and learn the chart library’s limits before designing for it. The scatter plot taught me all three.',
          ],
        },
      },
    ],
  },

  'azure-storage-mover-s3': {
    slug: 'azure-storage-mover-s3',
    skill: { label: 'One pattern for many cases', line: 'Four steps that 11+ data types share, so new sources launched without a new design cycle.' },
    accent: 'azure',
    mood: 'tide',
    navLabel: 'Azure Storage Mover',
    tabLabel: 'Storage Mover',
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
    skill: { label: 'Rethinking the model', line: 'The file share became its own Azure resource, so customers start from what they came to create.' },
    accent: 'azure',
    mood: 'tide',
    navLabel: 'Azure Files',
    tabLabel: 'Azure Files',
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
    skill: { label: 'Designing for AI', line: 'The first cost skill for Copilot in Azure, and Copilot patterns shared across Azure and aligned with Fluent.' },
    accent: 'azure',
    mood: 'tide',
    navLabel: 'Microsoft Cost Management',
    tabLabel: 'Cost Mgmt',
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
    skill: { label: 'Shipping end to end with AI', line: 'A club app in weekly use, built by AI agents from my plans, specs and design rules.' },
    accent: 'gold',
    mood: 'dawn',
    navLabel: 'BPM',
    tabLabel: 'BPM',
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
