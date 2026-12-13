// Written by scripts/export-knowledge.mjs from the published pages. Do not edit.
export default {
  "advertising-analytics": {
    "title": "Advertising Analytics",
    "navLabel": "Advertising Analytics",
    "sections": [
      {
        "id": "highlights",
        "label": "Highlights",
        "text": "Problem: Sellers could see how their ads performed but couldn’t tell what to change. The brief already implied a solution before we knew which decisions sellers needed help making.\nReframe: I rewrote the brief around one seller question: Do I need to change my ad strategy? 216 sellers ranked 7 needs. Their rankings and the data we could use narrowed the first version to 3 themes.\nOutcome: Advertising Analytics shipped in Q1 2022, Orange’s first new feature since 2021."
      },
      {
        "id": "setup",
        "label": "The setup",
        "text": "In early 2021, Jungle Scout shifted design resources toward Cobalt, its enterprise tool for large brands and agencies. Orange — the consumer product that Amazon sellers actually use day to day — fell behind on feature innovation as a result.\nI was given the chance to move to the Orange team. Leaving a team I’d grown to love was hard, but after talking it through with my manager I saw it as a real growth opportunity: a chance to bring my design-process and collaboration experience — plus my own background as an Amazon seller — to a product that badly needed it.\nAdvertising Analytics became the first net-new feature Orange had shipped since 2021, and I owned the design end to end, from November 2021 to February 2022: customer interviews, synthesis, brainstorming workshops, and a clean spec handoff to engineering. I worked with a product manager, a content strategist, engineers, a group PM and customer success."
      },
      {
        "id": "opportunity",
        "label": "The opportunity",
        "text": "Amazon sellers running Pay-per-click (PPC) campaigns were drowning in performance data with no way to turn it into action. They needed help understanding their advertising metrics and knowing what to do next to get their products to the top of the page.\nJungle Scout Orange offered no solution for this. So I moved into research to understand the opportunity before designing anything."
      },
      {
        "id": "research-qualitative",
        "label": "Research, part I — qualitative",
        "text": "Goal: understand what Orange customers actually need from advertising analytics, and where Amazon’s own Campaign Manager falls short for them.\nI interviewed 6 Orange customers across a range of selling experience, all actively running Amazon campaigns. What they said validated the brief’s problem, if not its solution:\n- “If I could hire someone to help me do this part of my business I would. Amazon PPC is definitely the one place where I overspend.”\n- “Amazon campaign features are really difficult to maneuver and to understand.”\n- “Didn’t expect ads to spend that much.”"
      },
      {
        "id": "synthesis",
        "label": "Synthesis",
        "text": "I ran synthesis sessions with my product manager in FigJam, first grouping notes by interview and then regrouping them by theme. Two needs kept coming back: sellers couldn’t make sense of the advertising metrics in front of them, and they wanted guidance on the moves that would actually lift their placement."
      },
      {
        "id": "research-quantitative",
        "label": "Research, part II — quantitative",
        "text": "Qualitative research told us what mattered. A quantitative study told us what mattered most.\nI built an in-app survey asking customers to rank 7 identified needs. 216 sellers responded (17% drop-off). \"Analyzing my PPC performance\" came out on top by a wide margin. Combined with a read on what data we already had available, that let us focus v1 on the three highest-value themes:\n- Analyze my PPC performance\n- PPC insights\n- Recommend a PPC strategy to learn"
      },
      {
        "id": "workshop",
        "label": "The workshop",
        "text": "Orange hadn’t had updates in a while, so a net-new feature made a lot of stakeholders eager to weigh in. Rather than fight that, I channeled it: I facilitated a 60-minute online brainstorming workshop built around the validated themes, with product and design leadership, engineering leads, customer success and marketing in the room.\nI opened with a quick recap of where the opportunity came from and how we’d arrived at the themes, then opened the floor. The ideas came fast. Afterwards the PM, engineering and I sorted every idea by theme and by engineering difficulty, which gave us a clear order for exploring the first version and a ballpark sense of what was feasible. Because everyone had been part of the process, there were no surprises at sign-off."
      },
      {
        "id": "design-process",
        "label": "Design process",
        "text": "Personas — I adapted our existing Orange personas to fit the advertising-analytics context using what the research surfaced: a beginner seller who knows ads matter but not why they cost so much, and an experienced seller who wants to see where they make or bleed money so they can move their budget.\nJobs to be done — one statement kept me honest about what the feature had to do: \"As an Orange user, I want to see if there are any changes I need to make to my PPC strategy. I expect the feature to answer all of my yes/no questions and some of my what/why questions.\"\nStaying on the same page — with my PM and content strategist I kept one spreadsheet that mapped every seller question to the component, metrics and minimum data range that would answer it, so design, copy and engineering always worked from the same list.\nData visualization — I took data sets that were foreign to most customers and shaped them into visualizations that answered real business questions. My PM, also an Amazon seller, and I spent a week mapping charts to the questions sellers actually ask, exploring several options for each, then concept-tested them on UserZoom Go with real Amazon sellers.\n- Metric cards reuse existing components, so a seller can scan impressions, clicks, sales, ACoS and TACoS at a glance.\n- A waterfall chart shows money moving step by step: revenue up, each cost down, net profit at the end.\n- A stacked bar chart splits total sales into ad sales and organic sales over time."
      },
      {
        "id": "usability",
        "label": "An unexpected finding",
        "text": "Usability testing turned up one chart that didn’t work. A scatter plot of ad spend against sales was meant to show whether ads pay off. Participants took longer on it than on anything else, and they worried their own data wouldn’t look like the prototype. They were right: a seller’s real numbers made a loose cloud of dots, not the tidy trend the mockup promised.\nSo I replaced it with a line chart over time: advertising cost against the one metric the seller picks, total sales, ACoS or TACoS. It answers the same question with data that reads the same whether it is tidy or messy."
      },
      {
        "id": "final-design",
        "label": "The final design",
        "text": "A three-tab feature that puts Jungle Scout’s industry expertise to work interpreting each seller’s advertising data:\n- Overview — company-level ads performance at a glance\n- Sales Activity — ASIN-level ads performance\n- Advertising Performance — campaign-agnostic view of top-performing campaigns, ad groups, keywords and product ads"
      },
      {
        "id": "handoff",
        "label": "Handing it to engineering",
        "text": "Charts break in the corners, so the spec covered them: what a tooltip shows on hover, what a chart looks like when every value is zero, its loading state, and how bars group when a date range ends partway through a week or month. I also tested the chart palette against protanopia, deuteranopia and tritanopia simulations so no two series could be confused.\nBefore launch we agreed how to judge it, using Google’s HEART framework: satisfaction from an in-product survey, engagement from which sections sellers found insightful and time on the feature, adoption from sellers connecting their Amazon ad data, retention from return visits, and task success from session recordings showing whether sellers used it as intended."
      }
    ]
  },
  "azure-storage-mover-s3": {
    "title": "Azure Storage Mover",
    "navLabel": "Azure Storage Mover",
    "sections": [
      {
        "id": "highlights",
        "label": "Highlights",
        "text": "Problem: Customers could migrate their data, but most Copilot migration-advisor sessions ended before customers finished the flow.\nReframe: I organized 11+ data types around the same four steps: check prerequisites, choose a source, choose a target, run the migration.\nOutcome: The redesigned flow reached general availability on October 27, 2026. Google Cloud Storage, OCI, and additional S3 sources used the same pattern in preview without a new design cycle."
      }
    ]
  },
  "azure-files": {
    "title": "Azure Files",
    "navLabel": "Azure Files",
    "sections": [
      {
        "id": "highlights",
        "label": "Highlights",
        "text": "Problem: To create a share, customers first had to understand storage accounts. Shares in the same account competed for performance and shared billing and security settings.\nReframe: Customers came to create a share, not an account. I designed the share as its own top-level Azure resource.\nOutcome: Customers can set performance and security per share, with Provisioned v2 SSD billing. In a Microsoft demo, provisioning 200 shares took about 50 seconds, compared with about 12 minutes using the classic flow."
      },
      {
        "id": "problem",
        "label": "The problem",
        "text": "Azure Files traditionally shared one resource with Blob Storage: a file share lived inside a storage account. For customers that had three costs:\n- They had to learn what a storage account is before they could get a share.\n- Shares in the same account competed for IOPS and capacity.\n- Billing and security applied to the whole account, not to each share."
      },
      {
        "id": "design",
        "label": "What I designed",
        "text": "I designed the share as its own top-level Azure resource, with:\n- Performance and security set per share.\n- Faster provisioning.\n- Provisioned v2 SSD billing."
      }
    ]
  },
  "microsoft-cost-management": {
    "title": "Microsoft Cost Management",
    "navLabel": "Microsoft Cost Management",
    "sections": [
      {
        "id": "highlights",
        "label": "Highlights",
        "text": "My work: I designed the first version of the cost skill for Copilot in Azure. In parallel, I was one of five designers who brought Azure’s Copilot interaction patterns together and aligned them with Microsoft’s Fluent design system."
      },
      {
        "id": "scope",
        "label": "What I owned",
        "text": "During this time I owned design across the cloud cost experiences. Two examples:\n- FinOps Foundation: promoting a cloud framework to standardize cloud operations.\n- The first version of the cost skill for Copilot in Azure."
      },
      {
        "id": "copilot-patterns",
        "label": "Copilot patterns",
        "text": "While the cost skill was in development, I was also one of five designers who consolidated the Copilot patterns in Azure and aligned them with Fluent."
      }
    ]
  },
  "bpm": {
    "title": "BPM — a badminton club, run by an app I own end to end",
    "navLabel": "BPM",
    "sections": [
      {
        "id": "highlights",
        "label": "Highlights",
        "text": "Problem: Sign-ups lived in a group chat, payments in a spreadsheet, and the waitlist in my head.\nReframe: I designed Home around three questions: When and where are we playing? Am I in? What do I owe? Everything else could wait.\nOutcome: The club uses the web app every week, with iOS and Android in beta. AI agents write the code from my plans; about 7,500 automated tests guard changes across about 720 merged pull requests."
      },
      {
        "id": "problem",
        "label": "The problem",
        "text": "A casual club runs on a weekly loop: open sign-ups, cap the courts, keep a waitlist, play, split the cost, chase who has not paid. In most clubs, mine included, that loop lives in a group chat and a spreadsheet, and the organiser carries the rest in their head.\nSo the Home screen answers the only three questions people open the app for: when and where, am I in, and what do I owe. Everything else in BPM is in service of those three, or it waits."
      },
      {
        "id": "running-it",
        "label": "Running it like a product, not a side project",
        "text": "Owning something alone makes it easy to build whatever is fun next. I put guardrails on myself that I would expect from a good product team:\n- A written north star and a list of non-goals. \"Generic court booking platform\" and \"multi-sport app\" are written down as drift, so I can say no to them quickly.\n- A change rule: every piece of work has to name the goal it serves, or it becomes a parked issue instead of a branch.\n- Kill criteria written before building. The engagement slice would be cut if fewer than 40% of early users came back to it more than once and fewer than 30% logged a game.\n- A plan document written first for every feature: the problem in the player’s own words, the kill criterion, the non-goals. Then the design, then the code, then the changelog."
      },
      {
        "id": "kudos",
        "label": "A small story: \"kudos goes away with the session too fast\"",
        "text": "Players can send kudos to people they played with. Two pieces of feedback came in: \"kudos goes away with the session too fast\", and \"how do I give kudos to other people?\" The second one stung, because my own answer to it was wrong.\nThe rule was \"you can thank someone who is on this week’s roster\". But I advance the session to next week a few minutes after play ends, so the people you had just played with stopped being eligible almost at once. On top of that, the kudos card hid itself when there was nobody to thank, so nobody could see the rule at all.\nThe fix had two halves. Eligibility became \"anyone you shared a roster with in your last eight sessions\", owned by one shared function so the screen and the server can never disagree about it. And the card is never allowed to vanish: it always shows loading, empty, error or ready, so a person can see why they can or can’t do something."
      },
      {
        "id": "honest-state",
        "label": "The thread through all my work: honest state",
        "text": "In my enterprise work on cloud migration, \"the job ran\" must never be read as \"the data is verified\". BPM is the same principle with nobody else to blame:\nA screen that failed to load must never look like a screen with nothing in it. An outage once looked exactly like \"no data\", so now every card tells the two apart, and the server answers a failed read with an error rather than an empty list.\nA quote is not a bill. A restring shows its exact price from the start, but it joins your balance only once it is really owed. A metric without enough data shows \"—\", never 0. And \"I don’t know yet\" is never shown as \"no\"."
      },
      {
        "id": "what-not-to-measure",
        "label": "Choosing what not to measure",
        "text": "The first Stats tab counted attendance and streaks. I deleted all of it. A casual player who missed three weeks does not need a broken streak telling them so. Stats now measures you against your own past, and comparing yourself with the club is opt-in, asked once, and private by default.\nThat was a product decision, not a backlog item, and I wrote it down so the AI-written weekly greeting is never even given attendance counts. That way it can’t bring the guilt back in."
      },
      {
        "id": "many-clubs",
        "label": "From one club to many, without breaking the first",
        "text": "To get ready for the app stores, BPM had to serve more than my club. I chose \"one account, many clubs\": a person is one account, and their role and display name belong to each club separately, because the same Lin can be an organiser in one club and a player in another.\nI phased it so it could always be rolled back with one setting, migrated the existing club in place without changing a single record id, and made sign-up invite-only with one-time links. The rule I designed around: a name only means something inside a club."
      },
      {
        "id": "ai-build",
        "label": "How I use AI to build it",
        "text": "I don’t write code. I write the plan, the design decisions and the rules, and AI coding agents implement them. The craft moved up a level: what I am really designing is the system that keeps a fast-moving AI build honest.\n- The design system enforces itself. Corner radii, the spacing scale, type sizes, sheet sizes and loading skeletons are checked by automated tests, so drift fails the build instead of waiting for a design review.\n- The project memory is a living document of decisions and the bugs behind them, so each new agent session starts from what the last one learned.\n- An AI review bot reviews every pull request against written review rules, and no change reaches production without passing the full test suite. About 7,500 automated tests guard about 720 merged pull requests.\n- AI is also in the product: a weekly read of your game, a plain-language verdict on how your racket fits you, and an organiser’s announcement tidied up before it goes out."
      },
      {
        "id": "now",
        "label": "Where it is now",
        "text": "In the first twelve days of first-party usage tracking, 19 members opened the app 210 times and moved between tabs 809 times. Next is the real test of multi-club: a second club running a full session from sign-up to settled bill.\nBPM is my proof that the principle I bring to enterprise work holds when I also own the strategy, the trade-offs and the consequences. It is also where I learned what a designer can do when AI does the building."
      }
    ]
  }
}
