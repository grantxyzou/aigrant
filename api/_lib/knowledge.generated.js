// Written by scripts/export-knowledge.mjs from the published pages. Do not edit.
export default {
  "about": {
    "label": "About Grant",
    "text": "Homepage introduction (written by Grant, first person): I’m a product designer at Microsoft Azure. I design AI and complex systems so they never imply more certainty than they have. Outside work I own BPM, a badminton club app that AI agents build from my plans.\n\nHomepage bio (written by Grant, first person): I remix music, try new technology early, and keep my rhythm through badminton and running. To me design is storytelling: it should connect people, whether that’s in a beat, an interface or a shared moment."
  },
  "work-azure": {
    "label": "Work experience · Microsoft Azure",
    "text": "Microsoft · Azure, 2022 – Present (written by Grant, first person): Storage Mover: I own the end-to-end migration flows, GA since Oct 2026.\nAzure Files: I designed the file share as its own top-level resource.\nCost Management: I led design, including the first Copilot cost skill. More details on Copilot for Azure are available from Grant on request."
  },
  "work-history": {
    "label": "Work experience · Jungle Scout and Visier",
    "text": "Jungle Scout, 2020 – 2022 (written by Grant, first person): I took Advertising Analytics from 6 customer interviews and a 216-person survey to a shipped feature. It was the product’s first new feature since 2021.\n\nVisier, 2018 – 2019 (written by Grant, first person): People analytics. I designed chart controls that kept large data sets honest, and a mobile-first careers site."
  },
  "storage-mover": {
    "label": "Azure Storage Mover · The outcome",
    "text": "Case study \"Azure Storage Mover\": Product designer owning the end-to-end data migration flows: turning 13 data types into a scalable pattern (written by Grant, first person)\nThe problem was experience, not capability. The funnel research found that most Copilot migration-advisor sessions didn’t finish. I redesigned the flow around one four-step model: prerequisites, source, target, run.\nRole: Product designer, owning the end-to-end data migration flows\nProduct: Azure Storage Mover\n\nThe outcome\nThe following semester, the redesigned migration UX reached general availability (GA) in the October 27, 2026 release. The two migration types that came after it, Files-to-Files and cross-tenant migration, shipped two months ahead of schedule."
  },
  "azure-files": {
    "label": "Azure Files · The problem",
    "text": "Case study \"Azure Files\": Making the file share its own Azure resource (written by Grant, first person)\nA file share used to live inside a storage account, next to Blob Storage. I designed the share as its own top-level Azure resource, with performance and security set per share, faster provisioning, and Provisioned v2 SSD billing.\nRole: Product designer\nProduct: Azure Files\n\nThe problem\nAzure Files traditionally shared one resource with Blob Storage: a file share lived inside a storage account. For customers that had three costs:\n- They had to learn what a storage account is before they could get a share.\n- Shares in the same account competed for IOPS and capacity.\n- Billing and security applied to the whole account, not to each share."
  },
  "azure-files-design": {
    "label": "Azure Files · What I designed",
    "text": "What I designed\nI designed the share as its own top-level Azure resource, with:\n- Performance and security set per share.\n- Faster provisioning.\n- Provisioned v2 SSD billing."
  },
  "cost-management": {
    "label": "Microsoft Cost Management · What I owned",
    "text": "Case study \"Microsoft Cost Management\": Product design lead, from 2022 until I joined the Storage team (written by Grant, first person)\nI led product design for Microsoft Cost Management and owned design across its cloud cost experiences, including the first version of the cost skill for Copilot in Azure.\nRole: Product design lead\nProduct: Microsoft Cost Management\nTimeline: 2022 until I joined the Storage team\n\nWhat I owned\nDuring this time I owned design across the cloud cost experiences. Two examples:\n- FinOps Foundation: promoting a cloud framework to standardize cloud operations.\n- The first version of the cost skill for Copilot in Azure."
  },
  "cost-management-patterns": {
    "label": "Microsoft Cost Management · Copilot patterns",
    "text": "Copilot patterns\nWhile the cost skill was in development, I was also one of five designers who consolidated the Copilot patterns in Azure and aligned them with Fluent."
  },
  "ads-setup": {
    "label": "Advertising Analytics · The setup",
    "text": "Case study \"Advertising Analytics\": Helping Amazon sellers monitor performance and discover insights (written by Grant, first person)\nJungle Scout's first net-new feature for the Orange consumer product since 2021 — a PPC analytics experience built from the ground up on customer research.\nRole: Design owner · Researcher · Workshop facilitator\nCompany: Jungle Scout (Orange)\nTimeline: Researched & designed 2021 · shipped Q1 2022\n\nThe setup\nIn early 2021, Jungle Scout shifted design resources toward Cobalt, its enterprise tool for large brands and agencies. Orange — the consumer product that Amazon sellers actually use day to day — fell behind on feature innovation as a result.\nI was given the chance to move to the Orange team. Leaving a team I’d grown to love was hard, but after talking it through with my manager I saw it as a real growth opportunity: a chance to bring my design-process and collaboration experience — plus my own background as an Amazon seller — to a product that badly needed it.\nAdvertising Analytics became the first net-new feature Orange had shipped since 2021, and I owned it end to end: customer interviews, synthesis, brainstorming workshops, and a clean spec handoff to engineering.\n\nThe opportunity\nAmazon sellers running Pay-per-click (PPC) campaigns were drowning in performance data with no way to turn it into action. They needed help understanding their advertising metrics and knowing what to do next to get their products to the top of the page.\nJungle Scout Orange offered no solution for this. So I moved into research to understand the opportunity before designing anything."
  },
  "ads-research": {
    "label": "Advertising Analytics · Research",
    "text": "Research, part I — qualitative\nGoal: understand what Orange customers actually need from advertising analytics, and where Amazon’s own Campaign Manager falls short for them.\nI interviewed 6 Orange customers across a range of selling experience, all actively running Amazon campaigns. Then I ran synthesis sessions with my Product Manager in FigJam, clustering what we heard into themes. What we heard: sellers couldn’t make sense of the advertising metrics in front of them, and they wanted guidance on the moves that would actually lift their placement.\n\nResearch, part II — quantitative\nQualitative research told us what mattered. A quantitative study told us what mattered most.\nI built an in-app survey asking customers to rank 7 identified needs. 216 sellers responded (17% drop-off). Combined with a read on what data we already had available, that let us focus v1 on the three highest-value themes:\n- Analyze my PPC performance\n- PPC insights\n- Recommend a PPC strategy to learn"
  },
  "ads-workshop": {
    "label": "Advertising Analytics · The workshop",
    "text": "The workshop\nOrange hadn’t had updates in a while, so a net-new feature made a lot of stakeholders eager to weigh in. Rather than fight that, I channeled it: I facilitated a 60-minute online brainstorming workshop built around the validated themes.\nI opened with a quick recap of where the opportunity came from and how we’d arrived at the themes, then opened the floor. The ideas came fast. Because everyone had been part of the process, there were no surprises at sign-off."
  },
  "ads-design": {
    "label": "Advertising Analytics · Design",
    "text": "Design process\nPersonas — I adapted our existing Orange personas to fit the advertising-analytics context using what the research surfaced.\nJobs to be done — one statement kept me honest about what the feature had to do: \"As an Orange user, I want to see if there are any changes I need to make to my PPC strategy. I expect the feature to answer all of my yes/no questions and some of my what/why questions.\"\nData visualization — I took data sets that were foreign to most customers and shaped them into visualizations that answered real business questions. My PM, also an Amazon seller, and I spent a week mapping charts to the questions sellers actually ask. Then I concept-tested them on UserZoom Go with real Amazon sellers.\n\nThe final design\nA three-tab feature that puts Jungle Scout’s industry expertise to work interpreting each seller’s advertising data:\n- Overview — company-level ads performance at a glance\n- Sales Activity — ASIN-level ads performance\n- Advertising Analytics — campaign-agnostic view of top-performing campaigns, ad groups, and product ads\n\nWhat I took away\nPull stakeholders in early and often. Demonstrating research as the project moved along — the workshop especially — meant I never had to dump a mountain of information at final sign-off. Progressive collaboration beats a big reveal.\nChallenge the brief; avoid \"solution-eering.\" When this brief arrived with a solution implied, I flagged it to the PM, ran the interviews to validate the real need first, and rewrote the brief to strip out the solution-suggestive language. Solving an unvalidated problem is the expensive mistake."
  },
  "bpm": {
    "label": "BPM · The problem",
    "text": "Case study \"BPM — a badminton club, run by an app I own end to end\": What I do when I am the designer, the PM and the person who answers the group chat (written by Grant, first person)\nBPM started as a fix for my own Thursday night badminton: sign-ups in a chat thread, a waitlist in my head, and money in a spreadsheet. It is now a web app, with iOS and Android versions in beta testing, covering sign-ups, waitlists, cost splitting, stringing, stats and multi-club support. I own every decision in it, and I don’t write code: AI coding agents build it from my written plans.\nRole: Founder · product designer · product owner\nPlatforms: Web app · iOS and Android in beta testing · English and 简体中文\nBuild: My plans, specs and design rules · all code written by AI agents (Claude Code)\nTimeline: 2026 – ongoing, used every week\n\nThe problem\nA casual club runs on a weekly loop: open sign-ups, cap the courts, keep a waitlist, play, split the cost, chase who has not paid. In most clubs, mine included, that loop lives in a group chat and a spreadsheet, and the organiser carries the rest in their head.\nSo the Home screen answers the only three questions people open the app for: when and where, am I in, and what do I owe. Everything else in BPM is in service of those three, or it waits."
  },
  "bpm-running": {
    "label": "BPM · Running it like a product",
    "text": "Running it like a product, not a side project\nOwning something alone makes it easy to build whatever is fun next. I put guardrails on myself that I would expect from a good product team:\n- A written north star and a list of non-goals. \"Generic court booking platform\" and \"multi-sport app\" are written down as drift, so I can say no to them quickly.\n- A change rule: every piece of work has to name the goal it serves, or it becomes a parked issue instead of a branch.\n- Kill criteria written before building. The engagement slice would be cut if fewer than 40% of early users came back to it more than once and fewer than 30% logged a game.\n- A plan document written first for every feature: the problem in the player’s own words, the kill criterion, the non-goals. Then the design, then the code, then the changelog."
  },
  "bpm-kudos": {
    "label": "BPM · The kudos story",
    "text": "A small story: \"kudos goes away with the session too fast\"\nPlayers can send kudos to people they played with. Two pieces of feedback came in: \"kudos goes away with the session too fast\", and \"how do I give kudos to other people?\" The second one stung, because my own answer to it was wrong.\nThe rule was \"you can thank someone who is on this week’s roster\". But I advance the session to next week a few minutes after play ends, so the people you had just played with stopped being eligible almost at once. On top of that, the kudos card hid itself when there was nobody to thank, so nobody could see the rule at all.\nThe fix had two halves. Eligibility became \"anyone you shared a roster with in your last eight sessions\", owned by one shared function so the screen and the server can never disagree about it. And the card is never allowed to vanish: it always shows loading, empty, error or ready, so a person can see why they can or can’t do something."
  },
  "bpm-honest-state": {
    "label": "BPM · Honest state",
    "text": "The thread through all my work: honest state\nIn my enterprise work on cloud migration, \"the job ran\" must never be read as \"the data is verified\". BPM is the same principle with nobody else to blame:\nA screen that failed to load must never look like a screen with nothing in it. An outage once looked exactly like \"no data\", so now every card tells the two apart, and the server answers a failed read with an error rather than an empty list.\nA quote is a range and a bill is a number. A restring shows \"$28–32\" while the price is still provisional, and the exact amount only once it is really owed. A metric without enough data shows \"—\", never 0. And \"I don’t know yet\" is never shown as \"no\"."
  },
  "bpm-stats": {
    "label": "BPM · Choosing what not to measure",
    "text": "Choosing what not to measure\nThe first Stats tab counted attendance and streaks. I deleted all of it. A casual player who missed three weeks does not need a broken streak telling them so. Stats now measures you against your own past, and comparing yourself with the club is opt-in, asked once, and private by default.\nThat was a product decision, not a backlog item, and I wrote it down so the AI-written weekly greeting is never even given attendance counts. That way it can’t bring the guilt back in."
  },
  "bpm-clubs": {
    "label": "BPM · From one club to many",
    "text": "From one club to many, without breaking the first\nTo get ready for the app stores, BPM had to serve more than my club. I chose \"one account, many clubs\": a person is one account, and their role and display name belong to each club separately, because the same Lin can be an organiser in one club and a player in another.\nI phased it so it could always be rolled back with one setting, migrated the existing club in place without changing a single record id, and made sign-up invite-only with one-time links. The rule I designed around: a name only means something inside a club."
  },
  "bpm-ai": {
    "label": "BPM · How I use AI to build it",
    "text": "How I use AI to build it\nI don’t write code. I write the plan, the design decisions and the rules, and AI coding agents implement them. The craft moved up a level: what I am really designing is the system that keeps a fast-moving AI build honest.\n- The design system enforces itself. Corner radii, the spacing scale, type sizes, sheet sizes and loading skeletons are checked by automated tests, so drift fails the build instead of waiting for a design review.\n- The project memory is a living document of decisions and the bugs behind them, so each new agent session starts from what the last one learned.\n- An AI review bot reviews every pull request against written review rules, and no change reaches production without passing the full test suite. Roughly 5,400 automated tests guard about 720 merged pull requests.\n- AI is also in the product: a weekly read of your game, a plain-language verdict on how your racket fits you, and an organiser’s announcement tidied up before it goes out."
  },
  "bpm-now": {
    "label": "BPM · Where it is now",
    "text": "Where it is now\nIn the first twelve days of first-party usage tracking, 19 members opened the app 210 times and moved between tabs 809 times. Next is the real test of multi-club: a second club running a full session from sign-up to settled bill.\nBPM is my proof that the principle I bring to enterprise work holds when I also own the strategy, the trade-offs and the consequences. It is also where I learned what a designer can do when AI does the building."
  },
  "background": {
    "label": "Grant’s background notes (not a page on this site)",
    "text": "Education: Bachelor of Arts in Interactive Arts and Technology, Simon Fraser University (2019).\n\nJob titles: Product Designer II at Microsoft (Azure), where he was also the design lead for Microsoft Cost Management, and Product Designer II at Jungle Scout; User Experience Designer I at Visier, after an internship there from May to December 2018."
  }
}
