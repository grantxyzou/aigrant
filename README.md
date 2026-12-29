# grantzou.com

AI portfolio for Grant Zou — product designer at Microsoft Azure.

Live: [grantzou.com](https://grantzou.com)

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite 7 |
| Styling | TailwindCSS 4 + custom CSS (IBM Plex Sans/Mono) |
| Backend | Vercel Functions (Node.js), one file per endpoint in `api/` |
| AI | Claude Opus 5.5 (Anthropic API) via `@anthropic-ai/sdk`, in `api/_lib/claude.js` |
| Hosting | Vercel (project `aigrant`) |
| CI/CD | Vercel's GitHub integration: every push to a PR gets its own preview URL; merging to `main` deploys production |

---

## Cloud Services

| Resource | Purpose |
|---|---|
| Vercel project `aigrant` | Hosts the site and runs `/api/*`. Settings → Environment Variables holds the keys |
| Anthropic API | Claude Opus 5.5 for the chat and the story canvas — key in `ANTHROPIC_API_KEY` |
| Vercel Web Analytics | Page views on every page (mounted in `src/main.jsx`). Vercel → aigrant → Analytics |
| Vercel Speed Insights | How fast pages load for real visitors (mounted in `src/main.jsx`). Vercel → aigrant → Speed Insights |
| Upstash for Redis (Vercel → aigrant → Storage) | Visits (pages, time on each, where from, roughly where), the questions asked in the chat with their answers, and the clicks out of the site. Read on the private `/insights` page. See "What visitors do" below |

The Azure Static Web App, its Front Door (`portfolio-fd-prod`) and the Azure OpenAI resource were deleted on 2026-12-01, once grantzou.com served from Vercel and `npm run eval:chat` passed there.

---

## Local Development

```bash
npm run dev           # Frontend only (Vite :5173); the chat shows "not available"
npm run dev:all       # Site + API together (npx vercel dev, :3000)
npm run build         # Production build → /dist
npm run eval:chat     # 25 visitor questions against the live chat (about 5 minutes)
npm run resume:pdf    # Remake public/Grant-Zou-Resume.pdf from the resume (Home, /) (needs Playwright with Chromium)
```

`npm run dev:all` needs the Vercel CLI linked once (`npx vercel link`), and reads the project's environment variables (`npx vercel env pull .env.local` to copy them down; `.env*` is gitignored).

**Environment variables** (Vercel → project → Settings → Environment Variables; never in code):

| Name | Needed | What it does |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Turns on Claude. Without it the chat answers from its built-in replies and the story page shows the case study itself, saying so |
| `CLAUDE_MODEL` | No | Swaps the model without a code change, e.g. `claude-haiku-5-5`. Run `npm run eval:chat` after any swap |
| `BPM_REPORTS_KEY` | No | Minted on BPM's Metrics page; turns on the live numbers strip on `/work/bpm` (via `/api/bpm-stats`). Without it the strip stays hidden and the case study keeps its dated figures |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | No | Set by Vercel when the Upstash database is connected (Storage). Without them nothing is kept and the chat works as before. `UPSTASH_REDIS_REST_URL` / `_TOKEN` also work |
| `INSIGHTS_KEY` | No | The passcode for `/insights`, chosen by Grant. Without it the page says so and shows nothing |
| `ALLOWED_ORIGINS` | No | Comma-separated origins allowed to call the API cross-site (default grantzou.com and www) |

**The AI** is Claude Opus 5.5, called from `api/_lib/claude.js`, the one place the API talks to Claude.

- The chat asks for **low effort** (how hard the model thinks before answering): short cited answers from a fixed text need little, and replies stay quick. The story asks for medium.
- The system prompt is **cached**: it is identical on every question, so after the first it is billed at about a tenth of the price.
- If the model declines a request on safety grounds, the API re-runs it on another model in the same call (`fallbacks: "default"`). If everything declines, the chat falls back to its built-in reply.
- The chat gets 30 seconds and one retry, the story one 60-second attempt; past that, each shows its non-AI fallback. (Vercel allows a function 300 seconds, so these are about the visitor's patience, not the platform.)

---

## Project Structure

```
aigrant/
├── src/                          # React frontend
│   ├── App.jsx                   # Main component — routes (home, case study, story, not found), layout, page titles
│   ├── profile.js                # Homepage intro, bio and work history (the page AND the chat read it)
│   ├── caseStudies.js            # The case studies (the pages AND the chat read them)
│   ├── App.css                   # All styles (CSS vars + Tailwind)
│   ├── ChatInterface.jsx         # AI chat overlay component
│   ├── GitHubActivity.jsx        # The contribution graph on the homepage (drawn here, no third-party widget)
│   ├── config.js                 # API paths and the contact email
│   └── main.jsx                  # Entry point
│
├── api/                          # Vercel Functions: each file here is an endpoint
│   ├── ask.js                    # /api/ask — the chat: rate limit, system prompt, Claude, fallbacks
│   ├── story.js                  # /api/story — the story canvas
│   ├── bpm-stats.js              # /api/bpm-stats — live BPM numbers
│   ├── github-activity.js        # /api/github-activity — the public GitHub contribution calendar, as data
│   └── _lib/                     # Shared code (a leading _ keeps Vercel from publishing it)
│       ├── claude.js             # The Claude client, model and fallbacks
│       ├── http.js               # Rate limit, caller IP, CORS, message sanitizing
│       ├── sources.js            # Citation ids the chat may use, each linked to a page section
│       ├── facts.json            # The few CONFIRMED facts no page shows (cited as [[background]])
│       ├── knowledge.js          # Turns the generated knowledge into the prompt block
│       ├── examples.js           # Few-shot examples (answer voice and shape)
│       └── *.generated.js        # Written by the build from the pages — never edit by hand
│
├── scripts/
│   ├── export-knowledge.mjs      # Build step 1: pages + facts.json → api/_lib/*.generated.js
│   ├── check-sources.mjs         # Build step 2: every citation points at a real section
│   ├── eval-chat.mjs             # npm run eval:chat — 25 visitor questions against a live chat
│   └── og-card.html              # The link-preview card. Open at 1200×630 and screenshot → public/og.jpg
│
├── vercel.json                   # Redirects (/bpm → /work/bpm), SPA routing, security headers
├── index.html                    # Page title, description and the link-preview (Open Graph) tags
├── design.md                     # Design system reference
└── vite.config.js
```

---

## API: `/api/ask`

**POST** — conversation mode
```json
{ "messages": [{ "role": "user", "content": "..." }, ...] }
```

**Streaming:** the chat sends `Accept: application/x-ndjson` and gets the answer as it is written, one JSON object per line: `{"type":"text","text":"…"}` pieces in order, then one `{"type":"done", …}` with the same fields as the JSON reply below. `done` is the answer of record: the page swaps in its resolved citations and sources, and a stream that fails or is refused part-way still ends with one complete (non-AI) answer. Without that header (`npm run eval:chat`, curl) the reply is plain JSON, as before.

**Off-topic questions** get a friendly one-line joke pointing the visitor to their own AI assistant, then one question about Grant's work (Grant, 2026-12-04). The "Ask Grant directly" link appears only under an answer that itself sends the reader to Grant's email, never under those jokes.

**Citations:** answers cite their sources inline as `[[id]]`. `api/_lib/sources.js` is the list of ids the server accepts (anything else is dropped), each pointing at a case-study section (`/work/<slug>#<section id>`). The response carries `sources: [{ id, label, href }]` in the order they're first cited, and `npm run build` fails if a source points at a section that no longer exists (`scripts/check-sources.mjs`).

**What it knows:** only what the site publishes, plus `api/_lib/facts.json`. `npm run build` first runs `scripts/export-knowledge.mjs`, which files every case-study section under the citation id whose anchor it sits below, and the homepage text (`src/profile.js`) under its own id, into `api/_lib/knowledge.generated.js`; the prompt carries that block. There is no hand-written copy of a fact to drift: change a page and the chat changes with the next build. A fact with no page goes in `api/_lib/facts.json`, and only once Grant has confirmed it.

**Checking it:** `npm run eval:chat` asks the live chat 25 questions: the ten a recruiter asks, then fifteen that follow how questions reach the chat (asked from a case study or About, as a follow-up, in Chinese, about the resume and how to reach Grant, and requests it should turn down). It fails if an answer speaks as Grant, refuses, cites nothing or the wrong page, misses the email hand-off, gives any other email, or runs past 120 words. Pass a URL to test elsewhere (`npm run eval:chat -- https://<preview>.vercel.app`), and a word after it to run only the questions that contain it. Run it after every prompt or knowledge change has deployed. Its questions are marked as Grant's own, so they don't count as visitors on `/insights`; a full run waits out the rate limit twice and takes about five minutes.

**Rate limit:** 10 requests / 2 min per IP (in memory, per server instance — it slows a visitor down rather than guaranteeing a hard cap)

**Response:**
```json
{ "success": true, "response": "...", "question": "..." }
```

---

## What visitors do

Vercel Web Analytics still counts page views (and is the only count before this existed). Everything below is kept in Upstash Redis (`api/_lib/store.js`) and read on **`/insights`**, a private page behind the `INSIGHTS_KEY` passcode, linked from nowhere and marked noindex. It covers the last 30 days.

- **Visits** (`src/track.js` → `POST /api/visit`). A visit is one browser tab. It records:
  - each page opened, with the time it was on screen (time in a background tab doesn't count) and how far down it was read
  - where the visit came from: the linking site, or a `utm_source` / `ref` tag in the link
  - roughly where the visitor is: the city, region and country Vercel reads from the address (`x-vercel-ip-*` headers)
  - phone, tablet or desktop, and whether this browser has been here before

  From these, `/insights` shows the average visit, time and read depth per page, first and last pages, the moves between pages, sources, places, and the last 100 visits step by step, including the questions asked and links clicked along the way. Kept four months, newest 5,000.
- **Questions**: every chat question with the answer it got, the page, how it was asked (typed, a suggested prompt, or a button on the page), the follow-up number, the country, and whether the built-in answer was used. The newest 2,000 are kept. The chat header says "Grant reads the questions".
- **Clicks** (`POST /api/track`): every link out of the site (by domain), the email link and the resume PDF, counted per day for a year.
- **Never kept**: IP addresses, and cookies (none are set). The visit id lives in `sessionStorage` and ends with the tab. An email address or phone number typed into a question is saved as `[email]` / `[number]`. Search engines and link previews are skipped. The homepage footer says what is counted.
- **Grant's own**: opening `/insights` marks that browser as Grant's. Its visits and clicks aren't sent, and its questions are kept but marked "you" and left out of the counts. Preview builds don't record visits or clicks, and their questions are marked with the build's name.
- Every write is best-effort with a 1.5-second limit: if the database is slow or missing, the site works as before.

---

## API: `/api/github-activity`

**GET** → `{ success, activity: { login, profile, total, days: [{ date, level, count }] } }`: the contribution calendar from the public profile `github.com/grantxyzou`, for the homepage graph.

- No token: it reads the same calendar anyone sees on the profile. The site's server fetches it, so the visitor's browser never talks to GitHub or a widget host and the Content-Security-Policy stays `'self'`.
- The calendar is HTML, not an API. If GitHub changes it and a full year of days can't be found, the answer is 503 and the homepage shows no graph, never a wrong one.
- Cached six hours (in memory and at Vercel's CDN).

---

## API: `/api/story`

**Switched off since 2026-12-04** (Grant: "The feature is not mature enough"). `STORIES_ENABLED` in `src/config.js` is `false`, so the chat shows no story button, `/story/<slug>` redirects to `/work/<slug>` (`vercel.json`), and this endpoint answers 404 without calling Claude. To bring stories back, set it to `true` and delete that redirect. What follows describes the feature when it is on.

**POST** `{ "project": "<case study slug>", "question": "..." }` → a story written for the question from that one case study, shown at `/story/<slug>?q=...` (the chat's "Go deeper" link opens it).

- The only source is the published case study, exported by `scripts/export-knowledge.mjs` to `api/_lib/caseStudies.generated.js` as the first step of `npm run build`. Re-run it (or the build) after editing a case study.
- Every block must cite the section ids it draws on; blocks citing nothing real are dropped (`dropped` counts them).
- `mode: "ai"` when Claude wrote it, held to a JSON schema by the API (`output_config.format`); `mode: "case-study"` (with a `reason`) when it couldn't, in which case the response is the case study itself. The page says which, every time.
- 15 requests / 2 min per IP, counted separately from the chat.

---

## Deployment

Vercel's GitHub integration builds every push: a pull request gets its own preview URL (run `npm run eval:chat -- <preview url>` against it), and merging to `main` deploys production. There is no workflow file to maintain. A bad deploy is rolled back from the Vercel dashboard (Deployments → an earlier one → Promote).

Environment variables live in Vercel → project → Settings → Environment Variables, per environment (Production, Preview). A change takes effect on the next deploy.

---

## Security Notes

- API keys are environment variables only — never in source code
- `.env*` and `.vercel/` are gitignored
- CORS: the API answers only grantzou.com (and www) cross-site; the site itself calls it same-origin
- The caller's IP comes from Vercel's `x-real-ip`, which Vercel overwrites, so it can't be spoofed
- Rate limiting is in memory, per server instance
- Run `npm audit` regularly. Last pass November 2026: no critical or high findings. Six moderate findings remain, all one `minimatch` advisory inside eslint (lint tooling, never deployed); its only fix is a major version eslint 9 does not support yet

---

## What's Done / What's Next

See [`design.md`](./design.md) for design system reference.
See [`.github/instructions/SPEC.md`](./.github/instructions/SPEC.md) for full roadmap.

### Done
- AI chat with full conversation history, on Claude Opus 5.5
- Chat knowledge built from the published pages at build time, plus confirmed facts in `api/_lib/facts.json`; `npm run eval:chat` checks its answers
- Skill tags on all work entries (mustard yellow)
- Dotted tooltip links in bio (music, tech, badminton → /bpm)
- Resume in sidebar (disabled, doc icon)
- AI disclaimer removed
- Typewriter footer updated
- npm vulnerabilities patched (March 2026)

### Next
1. **Perspectives toggle** — replace AI toggle with Recruiter · Collaborator · Client segmented control (`?as=recruiter` URL param)
2. **Case studies** — at least 1 Azure case study at `/work/azure-*`
3. **Next.js migration** — SSG for SEO; site currently invisible to Google
