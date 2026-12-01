# grantzou.com

AI portfolio for Grant Zou — product designer at Microsoft Azure.

Live: [grantzou.com](https://grantzou.com)

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite 7 |
| Styling | TailwindCSS 4 + custom CSS (IBM Plex Sans/Mono) |
| Backend | Azure Functions v4 (Node.js) |
| AI | Claude Opus 5.5 (Anthropic API) via `@anthropic-ai/sdk`, in `api/claude.js` |
| Hosting | Azure Static Web Apps |
| CI/CD | GitHub Actions — push to `main` triggers deploy (~2 min) |

---

## Cloud Services

| Resource | Region | Purpose |
|---|---|---|
| Azure Static Web Apps | Global CDN | Hosts frontend + routes `/api/*` to Functions |
| Azure Functions (in Static Web App) | — | Serverless API (`/api/ask`) |
| Anthropic API | — | Claude Opus 5.5 for the chat and the story canvas — key in `ANTHROPIC_API_KEY` |
| Azure OpenAI `grantxyzou-agentic-analysis-reso` | East US 2 | gpt-4o-mini — **no longer called** since the move to Claude (December 2026); safe to delete once Claude is confirmed live |
| Azure OpenAI `aigrant` | Canada Central | No deployment — unused |

---

## Local Development

```bash
npm run dev:all       # Vite :5173 + Azure Functions :7071
npm run dev           # Frontend only
npm run dev:api       # Functions only (cd api && func start)
npm run build         # Production build → /dist
```

Requires `api/local.settings.json` (gitignored):

```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "",
    "FUNCTIONS_WORKER_RUNTIME": "node",
    "ANTHROPIC_API_KEY": "<your-key>"
  }
}
```

**The AI** is Claude Opus 5.5, called from `api/claude.js` (the one place the API talks to Claude). Production reads `ANTHROPIC_API_KEY` from Azure Portal → Static Web App → Environment variables; it is never in code. Without it the chat answers from its built-in replies and the story page shows the case study itself, saying so. `CLAUDE_MODEL` (optional) swaps the model without a code change, e.g. `claude-haiku-5-5`; run `npm run eval:chat` after any swap.

- The chat asks for **low effort** (how hard the model thinks before answering): short cited answers from a fixed text need little, and replies stay quick. The story asks for medium.
- The system prompt is **cached**: it is identical on every question, so after the first it is billed at about a tenth of the price.
- If the model declines a request on safety grounds, the API re-runs it on another model in the same call (`fallbacks: "default"`). If everything declines, the chat falls back to its built-in reply.
- Static Web Apps ends an API request at 45 seconds, so the chat gets 20 seconds and one retry, and the story one 38-second attempt; past that, each shows its non-AI fallback.

Optional: `BPM_REPORTS_KEY` (minted on BPM's Metrics page) turns on the live numbers strip on `/work/bpm`, served by `/api/bpm-stats`. Without it the strip stays hidden and the case study keeps its dated figures.

---

## Project Structure

```
aigrant/
├── src/                          # React frontend
│   ├── App.jsx                   # Main component — layout, nav
│   ├── profile.js                # Homepage intro, bio and work history (the page AND the chat read it)
│   ├── caseStudies.js            # The case studies (the pages AND the chat read them)
│   ├── App.css                   # All styles (CSS vars + Tailwind)
│   ├── ChatInterface.jsx         # AI chat overlay component
│   ├── config.js                 # API URLs (dev vs prod) and the contact email
│   └── main.jsx                  # Entry point
│
├── api/                          # Azure Functions (deployed separately)
│   ├── src/functions/ask.js      # Ask chat — rate limit, system prompt, AI call, fallbacks
│   ├── src/functions/story.js    # Story canvas
│   ├── src/functions/bpmStats.js # Live BPM numbers
│   ├── sources.js                # Citation ids the chat may use, each linked to a page section
│   ├── facts.json                # The few CONFIRMED facts no page shows (cited as [[background]])
│   ├── knowledge.js              # Turns the generated knowledge into the prompt block
│   ├── examples.js               # Few-shot examples (answer voice and shape)
│   ├── *.generated.json          # Written by the build from the pages — never edit by hand
│   ├── host.json                 # Functions config
│   └── local.settings.json       # Local env vars (gitignored — never commit)
│
├── scripts/
│   ├── export-knowledge.mjs      # Build step 1: pages + facts.json → api/*.generated.json
│   ├── check-sources.mjs         # Build step 2: every citation points at a real section
│   └── eval-chat.mjs             # npm run eval:chat — 10 recruiter questions against the live chat
│
├── .github/
│   ├── instructions/SPEC.md      # Full redesign specification
│   └── workflows/                # GitHub Actions CI/CD
│
├── staticwebapp.config.json      # Routing + redirects (incl. /bpm → badminton app)
├── design.md                     # Design system reference
└── vite.config.js
```

---

## API: `/api/ask`

**POST** — conversation mode
```json
{ "messages": [{ "role": "user", "content": "..." }, ...] }
```

**Citations:** answers cite their sources inline as `[[id]]`. `api/sources.js` is the list of ids the server accepts (anything else is dropped), each pointing at a case-study section (`/work/<slug>#<section id>`). The response carries `sources: [{ id, label, href }]` in the order they're first cited, and `npm run build` fails if a source points at a section that no longer exists (`scripts/check-sources.mjs`).

**What it knows:** only what the site publishes, plus `api/facts.json`. `npm run build` first runs `scripts/export-knowledge.mjs`, which files every case-study section under the citation id whose anchor it sits below, and the homepage text (`src/profile.js`) under its own id, into `api/knowledge.generated.json`; the prompt carries that block. There is no hand-written copy of a fact to drift: change a page and the chat changes with the next build. A fact with no page goes in `api/facts.json`, and only once Grant has confirmed it.

**Checking it:** `npm run eval:chat` asks the live chat the ten questions a recruiter asks and fails if an answer speaks as Grant, refuses, cites nothing, misses the email hand-off, or gives any other email. Pass a URL to test elsewhere (`npm run eval:chat -- http://localhost:7071`). Run it after every prompt or knowledge change has deployed. It uses ten of the ten questions a visitor gets per two minutes.

**Rate limit:** 10 requests / 2 min per IP (in-memory — resets on cold start)

**Response:**
```json
{ "success": true, "response": "...", "question": "..." }
```

---

## API: `/api/story`

**POST** `{ "project": "<case study slug>", "question": "..." }` → a story written for the question from that one case study, shown at `/story/<slug>?q=...` (the chat's "Go deeper" link opens it).

- The only source is the published case study, exported by `scripts/export-knowledge.mjs` to `api/caseStudies.generated.json` as the first step of `npm run build`. Re-run it (or the build) after editing a case study.
- Every block must cite the section ids it draws on; blocks citing nothing real are dropped (`dropped` counts them).
- `mode: "ai"` when Claude wrote it, held to a JSON schema by the API (`output_config.format`); `mode: "case-study"` (with a `reason`) when it couldn't, in which case the response is the case study itself. The page says which, every time.
- 15 requests / 2 min per IP, counted separately from the chat.

---

## Deployment

Push to `main` → GitHub Actions builds with Vite → deploys to Azure Static Web Apps.

Production env vars are set in Azure Portal → Static Web App → Environment Variables.

---

## Security Notes

- API keys are environment variables only — never in source code
- `api/local.settings.json` is gitignored
- CORS: `Access-Control-Allow-Origin: *` (acceptable for public portfolio API)
- Rate limiting is in-memory — does not persist across Azure Function cold starts
- Run `npm audit` regularly. Last pass November 2026: no critical or high findings. Six moderate findings remain, all one `minimatch` advisory inside eslint (lint tooling, never deployed); its only fix is a major version eslint 9 does not support yet

---

## What's Done / What's Next

See [`design.md`](./design.md) for design system reference.
See [`.github/instructions/SPEC.md`](./.github/instructions/SPEC.md) for full roadmap.

### Done
- AI chat with full conversation history, on Claude Opus 5.5
- Chat knowledge built from the published pages at build time, plus confirmed facts in `api/facts.json`; `npm run eval:chat` checks its answers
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
