# Design System — grantzou.com

Reference for colors, typography, components, and interaction patterns.

---

## Color Tokens

| Token | Value | Usage |
|---|---|---|
| Background | `#111010` | Page base |
| Card surface | `#1a1918` | Elevated cards, overlays |
| Primary text | `#e8e4dc` (`--ink`) | Body copy |
| Muted text | `rgba(255,255,255,0.55–0.80)` | Secondary labels, metadata |
| Accent orange | `#e8724a` | Interactive elements, CTAs |
| Accent blue | `#5b8fff` | Links (replaced by mustard for tags) |
| Mustard yellow | `#c9a84c` | Links, the contact buttons, the active navigation item (Home · AI · Resume) |
| Court green | `#52a850` | Badminton dotted underline |
| Divider | `#3B3B3C` | Hairline rules between sections. Never an outline around a container (see Surfaces) |
| Overlay bg | `rgba(255,255,255,0.07–0.08)` | Glass/frost surfaces |

---

## Typography

| Role | Font | Size | Weight |
|---|---|---|---|
| Name display | IBM Plex Sans | 24–32px (clamp) | 600 |
| Section title | IBM Plex Sans | 13px | 500 |
| Body / bio | IBM Plex Sans | 16px | 400 |
| Experience description | IBM Plex Sans | 16px | 400 |
| Tags / mono labels | IBM Plex Mono | 12px | 400 |
| Tooltip | IBM Plex Mono | 12px | 400 |
| Muted metadata | IBM Plex Sans | 13px | 400 |

Line heights: `1.4` (display) · `1.5` (body) · `22–24px` (experience text)

---

## Surfaces

**No container has an outline** (Grant, 2026-12-01: "I don't like the visual of a container with strokes. The elevation will set foreground and back apart"). A card, the chat, an input, a chip or a toggle is a lighter fill than the page, and a shadow lifts it. That covers gradient rings and inset highlight lines too: they are strokes by another name.

| Height | Used by | Fill | Shadow |
|---|---|---|---|
| In the page | Case-study callout, live numbers, next-case-study card, GitHub graph, screenshots | `--surface` (`--surface-hover` on hover) | `--elev-card` |
| Floating | Bio card (the same card on a phone, where it sits in the page's flow under the header), ask bar, chat card and sheet, tooltip | `--surface-float` over a backdrop blur. The docked chat card uses exactly the bio card's glass (Grant, 2026-12-02: "make it more translucent"); the phone's chat sheet stays dark, because it covers page text | `--elev-float` |

The tokens are in `:root` in `src/App.css`. They are deliberately light (Grant, 2026-12-01: "the cards is a little too heavy"): a card reads as a faint lift off the page, about 3% white with a short soft shadow, not a grey slab. Inside the chat, the header, the conversation and the text box share one fill with no bands or rules between them; the conversation fades out at both ends instead (Grant, 2026-12-01: "Blend"). The lines that remain are not containers: the hairline rules between sections, and the gold bar beside a case study's summary. An input in use gets a brighter fill and a soft glow, not a ring; keyboard focus outlines (`:focus-visible`) stay, because they are how someone without a mouse sees where they are.

---

## Layout

```
NAV (sticky) ──────────────────────────────────────
 Grant Zou · a(i) product designer       [Home · AI · Resume]

┌─── SIDEBAR (fixed/scrolls) ──┬─── MAIN (scrolls) ────────┐
│ Bio text                      │ About blurb               │
│                               │ ─────────────────────     │
│ @granitez (Instagram)         │ WORK EXPERIENCE           │
│ LinkedIn                      │  · Microsoft Azure        │
│ GitHub                        │    description            │
│ Resume (disabled)             │    [tags] [tags] [tags]   │
│                               │  · Jungle Scout           │
│                               │  · Visier                 │
│                               │ ─────────────────────     │
│                               │ [Chat — AI mode only]     │
│                               │ Footer typewriter         │
└───────────────────────────────┴───────────────────────────┘
```

Padding: `clamp(16px, 4vw, 88px)` · Max width: `1440px`

---

## Components

### Experience Item
```
Company · Period
Role (optional)
Description text
[tag] [tag] [tag]          ← mustard yellow pills
→ View work               ← renders only when viewWork URL is set
```

### Tooltip Link `.tooltip-link-wrapper`
Wraps any inline text with:
- Dotted underline: `2px` thick, `5px` offset, `rgba(255,255,255,0.45)`
- On hover: underline brightens to `rgba(255,255,255,0.85)`
- Tooltip: liquid glass frost (`backdrop-filter: blur(24px) saturate(180%)`)
- Tooltip animates up 4px + fade in (0.18s ease)

**Variants:**
- Default — white dotted underline, "coming soon" tooltip
- `.dotted-link-court` — `#52a850` court green, used on "badminton" → `/bpm`

### Social Link `.social-link`
- Icon (react-icons) + text label
- `.social-link-disabled` — `opacity: 0.3`, `pointer-events: none` (Resume)

### AI Chat (visible in AI mode only)
- Fixed bottom input bar → triggers full-screen overlay
- Full conversation history sent to `/api/ask` on each message
- Suggested prompts popup (sparkle icon)
- Markdown parsing: bold, bullet lists, numbered lists
- Liquid glass chat overlay with typing indicator until the first words arrive
- Answers write themselves in, like Claude's own apps (Grant, 2026-12-04: "the motion and text compilation should behave like Claude"): the text appears at a steady pace however the network delivers it, the question just asked moves to the top of the conversation with its answer written below, and the sources and "Get in touch" fade in once the answer is done. Asked for less motion, text appears as it arrives and nothing fades
- No "AI story" button under answers: AI stories are switched off (Grant, 2026-12-04, `STORIES_ENABLED` in `src/config.js`)

### Sticky Header
- Not sticky since 2026-12-14: the name is in the page and scrolls away with it, with no backing band; only the controls float
- Left: name + "a product designer". A semibold "ai" sits on top of the plain "a", invisible at the top of the page; as the page starts to scroll the two crossfade, and "ai" is fully there once the page has moved by that line's own height, while the name is still in view (until 2026-12-20 it was timed to the projects, which a header that scrolls away never showed). The slot is always as wide as the semibold "ai", so the line never changes width (`revealAi` in `src/App.jsx`, `.header-ai` in `src/App.css`)
- Right: AI toggle (will become Perspectives segmented control)

---

## Interactions

| Interaction | Spec | Status |
|---|---|---|
| Background parallax | Mouse-tracked gradient shift | ✅ Live |
| Footer typewriter | IntersectionObserver + 2s fallback | ✅ Live |
| AI toggle | Boolean on/off, `#ai` hash, chat overlay | ✅ Live |
| Tooltip links | Dotted underline + frost glass tooltip | ✅ Live |
| Tag rendering | Mustard pills from `exp.tags[]` array | ✅ Live |
| View work link | Renders from `exp.viewWork` URL | ✅ Wired (no URLs yet) |
| Navigation | Home · AI · Resume, on every page | ✅ Live |
| Work entry hover | Subtle left border accent | ⬜ Not built |
| Page entrance stagger | intro → bio → work entries, 60ms apart | ✅ Live |
| Link arrow hover | Arrow leans 4px toward where it goes | ✅ Live |

---

## Motion

**The rule:** something moves only to show where it came from or where it went. Nothing loops for decoration except the slow background glow.

**One feel.** Everything uses `--ease-spring` (`cubic-bezier(0.32, 0.72, 0, 1)`: quick start, soft landing, the curve of an iOS sheet) and one of three durations: `--dur-fast` 0.2s (press, hover), `--dur` 0.4s (things that travel a little), `--dur-slow` 0.6s (arrival). The tokens are in `:root` in `src/App.css`; the rules are under "Motion" at the end of that file.

| Moment | What moves | Timing |
|---|---|---|
| Arrival (first page only) | Intro, bio, then each entry rise 14px and fade in | 0.6s each, 60ms apart |
| Into a case study | Old page steps back (scale 0.985) and fades; new page rises 18px into place | 0.22s out, 0.5s in |
| Back | The reverse, and the page returns to where the reader was | 0.22s out, 0.5s in |
| Ask bar during a page change | Nothing: it belongs to the window | — |
| Press | Buttons and cards give (scale 0.97) and settle back | 0.2s |
| Hover (pointer devices) | Cards lift 2–3px; a link's arrow leans 4px toward where it goes | 0.2–0.4s |
| Chat sheet | Slides up; on touch, follows the finger when dragged by its header, and closes if pulled 120px or flicked | 0.5s |
| A source link in the chat | The page changes at once behind the sheet; the sheet sliding away reveals it | 0.5s |
| Docked chat (every page, wherever the bio card is on the side: 769px and wider) | The ask bar sits at the bottom of the left column, under the bio card on the homepage. Clicking it grows it upward into a chat card, and the bio card rises by the same distance, so the two stay one column. Closing reverses it. In a window too short for both, the bio fades out while the chat is open. The card stays open while pages change beside it. Case studies keep the left column for it: their text starts where the homepage's does | 0.4s |
| Chat on the phone layout (768px and narrower, bio card on top) | A centred bar along the bottom and the sheet below | — |
| "a" → "ai" in the header | Only opacity: a plain "a" fades out as a semibold "ai" fades in over it, tied to the first line's height of scrolling, so it is done before the name leaves | follows the scroll |
| Footer line | Types once when scrolled into view | — |

Page changes use the browser's View Transitions API (`showPage` in `src/App.jsx`); a browser without it changes the page with no animation.

**Reduced motion.** When the device asks for less motion, nothing loops or travels: page changes become a 0.15s fade, the arrival and typing are skipped, and the background glow holds still. The rule is the last block in `src/App.css`, so it wins.

---

## Voice

The homepage speaks as Grant, in the first person: the intro, the bio card, each job's lines and the project lines. Since 2026-12-02 the words are Grant's own, written on the canvas ("Home · editable design") and proofread there, then carried to the site as written. The intro leads with Azure ("Complex systems need clear state"); the bio is three short paragraphs. The chat is the exception: it is an AI guide and always speaks about Grant in the third person.

---

## The bio card's links

Under "How to reach me", one link per row, each an icon and the handle (email grantxyzou@gmail.com, Instagram granitez, LinkedIn grantxyzou, Resume, GitHub grantxyzou), in that order, from Grant's canvas (2026-12-02); the email came first on 2026-12-03, after a review found the site had no standalone email link. GitHub comes last because its year of contributions sits right under it, small, filling the card's width (it was a section of its own in the main column). On a desktop window shorter than 820px the email takes its own row and the other four links sit two by two so the card fits under the header, and on any window the card never climbs over the name: it scrolls inside itself instead.

## Home and About (2026-12-13)

Grant: "Home becomes the resume (downloadable); Resume becomes About me", built from the canvas boards "Proposal: Home is the resume" and "Proposal: About me".

**Home (`/`) is the resume** (`src/Resume.jsx`, words in `src/resume.js`): the header (Grant Zou, a product designer) and "How to reach me" in the left column, the resume beside them, the PDF's download beside the menu. On screen it leaves out the name and contact lines (the header and the card show them), shows BPM's three screens under the project, a "More about me →" link under About me, and "Tools I build with" in place of the skills list. The PDF keeps the name, the contact lines and the skills (scanners read them); `.resume-print-only` and `.resume-screen-only` split the two. Home's type and spacing are Grant's: section headings 17px Plex Sans, 48 between sections, 32 between jobs, 20 under a heading, 12 between paragraphs. `/resume` now opens Home.

**How to reach me** has one row per link with its action at the row's end, a small round button: the email's copy button, LinkedIn's arrow out (Grant: "This looks out of place. How do we anchor it?"). On a phone the card closes the page, under the resume.

**About (`/about`, `src/About.jsx`, words in `src/profile.js`)**: the greeting with a smile, a concrete first line (stringing and mixing) and the line Grant kept from the old bio; then How I work with AI (three fill-only cards), After work (the BPM story and its site), and Elsewhere (email with copy, LinkedIn, Instagram, GitHub and its year). The left column keeps the header and the chat. Grant's second pass on the board took out the menu under the greeting, What I believe and the note under the cards, and drew a strip of four photos across the page under the greeting; it waits for his photos.

The old Home's Work experience rows with their "Summarize" pills, the vault's flower, the footer's typing line and the old bio card went with this change; the sections below describe them as they were.

---

## Work experience and the resume

**Work experience is a list to scan.** One tight row per job: the dates in a mono column on the left (128px), then the company and one line per product. A hairline separates rows; on a phone the dates sit above the company. There are no skill tags (Grant, 2026-12-01: "Take out those tags. Useless."), on the homepage's jobs or its projects.

**The words are the links.** A product's name in the line opens its write-up (Grant, 2026-12-02: "Hyper link the body"), so there is no separate row of links. `src/profile.js` writes each line as pieces, plain text or `{ text, href }`, and works out the plain description (what the chat reads) and the list of write-ups from them.

**"Summarize" hands the question to the chat.** Each line that names a write-up has a small gold pill (Grant picked option D, 2026-12-02). Pressing it sends "Summarize the highlights of … in three short points." to the chat card through `askGuide()` in `src/askGuide.js`; the answer is the chat's normal answer, with its sources and its link to the write-up. With a mouse the pill waits in the empty margin under the dates, level with its line: faint when you are on the job, clear on the line you point at or tab to. It is not at the end of the line because there it needs a row of its own on wide screens and the text would jump when it showed. With a finger there is no hover, so the spark alone sits at the end of the line, always visible, with a finger-sized area around it.

**The resume** (`/resume` until 2026-12-13, now Home; `src/Resume.jsx`, content in `src/resume.js`) follows the format of the resume Grant has used since 2020 (2026-12-02: "resume follow this format"): the name in tall condensed capitals with the title under it and contact lines top right; work experience and projects in the wide left column, each entry a role, a "where and when" line and paragraphs; about, education, achievements and skills in the narrow right column. Headings use IBM Plex Sans Condensed (two weights in `public/fonts`, used nowhere else). A product's name in a paragraph links to its write-up by full address, so the link works from the PDF too. Where the sheet is narrower than 640px (a phone, or a tight space beside the chat) it becomes one column: about first, then work, then the rest. Every line restates a published page, a confirmed fact or the 2020 resume. The download icon in the menu serves `public/Grant-Zou-Resume.pdf`, a light one-page Letter file made from the page's own print styles by `npm run resume:pdf`. `npm run build` fails if the resume changed and the PDF was not remade.

---

## Navigation

**Home · About** since 2026-12-13 (before that Home · Resume, and Home · AI · Resume until 2026-12-06), pinned top right in the same spot on every page (Grant, 2026-12-02: "keep this persistent", "should not move in position"; 2026-12-03: "Home, AI, Resume", renamed from Grant · Ask AI · Resume): level with the top of the name on Home, in the bio card's glass, and it never moves as you scroll or change pages. The page's own item is lit (Home on Home and the write-ups, Resume on `/resume`); AI opens the chat and lights up beside it while the chat is open (`html[data-chat]`, set by the chat). On `/resume` a download icon opens out at the end of the menu (Home · AI · Resume · ↓; Grant, 2026-12-03, option 1 of four mock-ups), replacing the page's old Back and Download PDF row; the menu grows to the left there. The resume leaves room at its top so the menu never sits on the name, and print leaves the switch out of the PDF. It replaced the "read as recruiter · collaborator · client" lenses; those, their `?as=` links and `src/perspectives.json` are gone. The AI-written story pages (switched off since 2026-12-04, below) keep their own layout.

---

## Planned: Case Studies

Route: `/work/azure-*`, `/work/jungle-scout`, `/work/visier`

Structure per page:
1. Context & Problem
2. My Role & Constraints
3. Research & Discovery
4. Design Decisions
5. Outcome

Requires: React Router (or Next.js pages in future migration)

---

## File Map

| File | What it owns |
|---|---|
| `src/App.jsx` | Layout, nav, TooltipLink, SocialLinks |
| `src/profile.js` | Homepage intro, bio and work history (also the chat's knowledge) |
| `src/App.css` | All visual styles — tokens, layout, components, animations |
| `src/ChatInterface.jsx` | Chat overlay, message formatting, API calls |
| `src/config.js` | API URL (dev vs prod switch) |
| `api/ask.js` | The chat endpoint: system prompt, few-shot injection, Claude call, fallbacks |
| `api/_lib/` | Shared API code: Claude client, rate limiter, citation sources |
| `api/_lib/examples.js` | Few-shot examples (the chat's voice and answer shape) |
| `api/_lib/facts.json` | Confirmed facts no page shows; everything else the chat knows is built from the pages |
| `.github/instructions/SPEC.md` | Full redesign specification + launch checklist |
| `design.md` | This file — design system reference |
| `README.md` | Project setup, stack, cloud services |
