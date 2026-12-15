// Reading the numbers on the private /insights page (Insights.jsx): what
// stands out, what to improve, who a visit could be and what happened in it,
// each in plain words. Every line is a rule over the figures the server sends
// (api/_lib/summary.js), carries the figure it rests on, and stays quiet when
// there are too few visits to say anything. No model writes these.

// Fewer than this in a group and a comparison is noise, not a pattern.
const ENOUGH = 5

export function duration(ms) {
  const s = Math.round((ms || 0) / 1000)
  if (s < 1) return '–'
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  return s % 60 ? `${m}m ${s % 60}s` : `${m}m`
}

const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`
const times = (a, b) => (b > 0 ? a / b : 0)
const fold = (x) => `${x >= 10 ? Math.round(x) : x.toFixed(1)}×`

// ---- Who it could be ----------------------------------------------------------

const WHO = {
  hiring: 'a recruiter or hiring manager',
  reviewer: 'a designer or interviewer reading closely',
  acquaintance: 'someone who already knows you',
  builder: 'a developer from GitHub',
  assistant: 'someone sent by an AI assistant',
  searcher: 'someone who searched for you',
  curious: 'a curious visitor trying the AI',
  glance: 'a passer-by',
  browser: 'a casual browser',
}
export const whoName = (kind) => WHO[kind] || WHO.browser
export const whoTitle = (who) => {
  const name = whoName(who?.kind)
  return `${who?.sure ? 'Likely' : 'Possibly'} ${name}`
}
// For the chart of the month's visitors: the sort as a short label.
const GROUP = {
  hiring: 'Recruiter or hiring manager',
  reviewer: 'Designer or interviewer',
  acquaintance: 'Already knows you',
  builder: 'Developer from GitHub',
  assistant: 'Sent by an AI assistant',
  searcher: 'Searched for you',
  curious: 'Tried the AI',
  glance: 'Passer-by',
  browser: 'Casual browser',
}
export const whoGroup = (kind) => GROUP[kind] || GROUP.browser

// ---- What happened in a visit ---------------------------------------------------

// One visit as a sentence or two: how it arrived, each page in order with the
// time on it, and what was asked or clicked on the way.
export function story(v, { pageName, clickName }) {
  const steps = v.steps || []
  const views = steps.filter((s) => s.t === 'page')
  if (!views.length) return 'Opened the site and left before a page was counted.'
  const arrived = v.source === 'direct' ? 'Arrived directly' : `Arrived from ${v.source}`
  const parts = []
  let first = true
  // A page reported twice in a row is one stay on it.
  const merged = []
  for (const s of steps) {
    const prev = merged.at(-1)
    if (s.t === 'page' && prev?.t === 'page' && prev.path === s.path) {
      merged[merged.length - 1] = { ...prev, ms: prev.ms + s.ms, scroll: Math.max(prev.scroll || 0, s.scroll || 0) }
    } else merged.push(s)
  }
  for (const s of merged) {
    if (s.t === 'page') {
      const read = s.ms > 0 ? ` (${duration(s.ms)}${s.scroll ? `, read ${s.scroll}%` : ''})` : ''
      parts.push(`${first ? 'started on' : 'went to'} ${pageName(s.path)}${read}`)
      first = false
    } else if (s.t === 'ask') {
      parts.push(`asked the AI “${s.q}”`)
    } else if (s.t === 'click') {
      const name = clickName(s.name)
      parts.push(s.name === 'resume-pdf' ? 'downloaded the resume PDF' : s.name === 'email' ? 'clicked the email link' : `clicked out to ${name}`)
    }
  }
  const last = parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, then ${parts.at(-1)}` : parts[0]
  const device = v.device ? ` on a ${v.device}` : ''
  return `${arrived}${device}${v.returning ? ', not for the first time' : ''}: ${last}.`
}

// ---- When they visit ---------------------------------------------------------------

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const WEEKDAYS_LONG = ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays']
export const BLOCK_HOURS = 3
const hourLabel = (h) => (h % 24 === 0 ? '12 am' : h === 12 ? 'noon' : h < 12 ? `${h} am` : `${h - 12} pm`)
export const blockLabel = (b) => hourLabel(b * BLOCK_HOURS)
export const blockRange = (b, join = 'to') => `${hourLabel(b * BLOCK_HOURS)} ${join} ${hourLabel((b + 1) * BLOCK_HOURS)}`

// Visit starts counted by weekday and three-hour block, in the viewer's time.
export function weekGrid(starts) {
  const grid = WEEKDAYS.map(() => Array(24 / BLOCK_HOURS).fill(0))
  for (const ms of starts || []) {
    const d = new Date(ms)
    grid[(d.getDay() + 6) % 7][Math.floor(d.getHours() / BLOCK_HOURS)] += 1
  }
  return grid
}

// ---- What stands out ------------------------------------------------------------------

// Each observation: { head, detail }. Up to six, the firmest first.
export function patterns(data, { pageName }) {
  const out = []
  const s = data.summary || {}
  const n = s.visits || 0
  if (n < ENOUGH) return out

  // This week against the one before.
  const days = data.days || []
  const week = days.slice(0, 7).reduce((t, d) => t + (d.visits || 0), 0)
  const before = days.slice(7, 14).reduce((t, d) => t + (d.visits || 0), 0)
  if (week + before >= 10 && before > 0) {
    const change = Math.round(((week - before) / before) * 100)
    if (Math.abs(change) >= 15) {
      out.push({
        head: `Visits are ${change > 0 ? 'up' : 'down'} ${Math.abs(change)}% on last week`,
        detail: `${week} in the last 7 days, ${before} in the 7 before.`,
      })
    }
  }

  // The busiest day and time.
  const grid = weekGrid(data.starts)
  const total = grid.flat().reduce((a, b) => a + b, 0)
  if (total >= 10) {
    const byDay = grid.map((row) => row.reduce((a, b) => a + b, 0))
    const byBlock = grid[0].map((_, b) => grid.reduce((t, row) => t + row[b], 0))
    const topDay = byDay.indexOf(Math.max(...byDay))
    const topBlock = byBlock.indexOf(Math.max(...byBlock))
    out.push({
      head: `Busiest on ${WEEKDAYS_LONG[topDay]}, and from ${blockRange(topBlock)}`,
      detail: `${Math.round((byDay[topDay] / total) * 100)}% of visits start on a ${WEEKDAYS_LONG[topDay].slice(0, -1)}; ${Math.round((byBlock[topBlock] / total) * 100)}% start between ${blockRange(topBlock, 'and')}, your time.`,
    })
  }

  // The source whose visitors go deepest.
  const overallMulti = 100 - (s.onePageShare || 0)
  const sources = (data.compare?.sources || []).filter((x) => x.visits >= ENOUGH)
  const deepest = [...sources].sort((a, b) => b.multiShare - a.multiShare)[0]
  if (deepest && sources.length > 1 && deepest.multiShare >= overallMulti + 10) {
    out.push({
      head: `Visitors from ${deepest.name} go deepest`,
      detail: `${deepest.multiShare}% of those ${deepest.visits} visits read more than one page (${overallMulti}% overall), and they last ${duration(deepest.avgMs)} on average.`,
    })
  }

  // Who is visiting, by the guess.
  const serious = (data.audience || []).filter((a) => a.name === 'hiring' || a.name === 'reviewer').reduce((t, a) => t + a.count, 0)
  if (serious >= 3) {
    out.push({
      head: `About ${Math.round((serious / n) * 100)}% of visits look like hiring interest`,
      detail: `${plural(serious, 'visit')} read closely, came from LinkedIn and read on, or reached for the resume or the email link.`,
    })
  }

  // Desktop against phone.
  const devices = data.compare?.devices || []
  const desk = devices.find((d) => d.name === 'desktop')
  const phone = devices.find((d) => d.name === 'phone')
  if (desk?.visits >= ENOUGH && phone?.visits >= ENOUGH) {
    const ratio = times(desk.avgMs, phone.avgMs)
    if (ratio >= 1.3 || (ratio > 0 && ratio <= 0.77)) {
      const [long, short] = ratio >= 1 ? [desk, phone] : [phone, desk]
      out.push({
        head: `${long.name === 'desktop' ? 'Desktop' : 'Phone'} visits last ${fold(times(long.avgMs, short.avgMs))} longer than ${short.name} visits`,
        detail: `${duration(long.avgMs)} against ${duration(short.avgMs)}; ${long.multiShare}% against ${short.multiShare}% read more than one page.`,
      })
    }
  }

  // People who come back.
  const again = (data.compare?.returning || []).find((r) => r.name === 'returning')
  const fresh = (data.compare?.returning || []).find((r) => r.name === 'new')
  if (again?.visits >= ENOUGH && fresh?.visits >= ENOUGH && times(again.avgMs, fresh.avgMs) >= 1.3) {
    out.push({
      head: `Returning visitors stay ${fold(times(again.avgMs, fresh.avgMs))} longer`,
      detail: `${duration(again.avgMs)} against ${duration(fresh.avgMs)} for a first visit.`,
    })
  }

  // The most common next step.
  const move = (data.moves || [])[0]
  if (move?.count >= 3) {
    const [from, to] = move.name.split(' → ').map(pageName)
    out.push({ head: `The usual next step is ${from} → ${to}`, detail: `Taken ${plural(move.count, 'time')} this month.` })
  }

  // The page read furthest.
  const read = (data.pages || []).filter((p) => p.timed >= ENOUGH && p.avgScroll != null)
  const best = [...read].sort((a, b) => b.avgScroll - a.avgScroll)[0]
  if (best && read.length > 1) {
    out.push({ head: `${pageName(best.path)} is read furthest`, detail: `${best.avgScroll}% of the way down on average, over ${plural(best.timed, 'reading')}.` })
  }

  // Reaching for the resume or the inbox.
  if ((s.resumeVisits || 0) + (s.emailVisits || 0) > 0) {
    out.push({
      head: `${plural(s.resumeVisits || 0, 'visit')} downloaded the resume, ${s.emailVisits || 0} clicked the email link`,
      detail: 'The two clearest signs that someone wants to take it further.',
    })
  }

  return out.slice(0, 6)
}

// ---- What to improve -------------------------------------------------------------------

// Each suggestion: { head, detail, why }. `why` is the figure it rests on.
export function improvements(data, { pageName }) {
  const out = []
  const s = data.summary || {}
  const n = s.visits || 0
  if (n < ENOUGH) return out
  const pages = data.pages || []
  const entries = new Map((data.entries || []).map((e) => [e.name, e.count]))
  const exits = new Map((data.exits || []).map((e) => [e.name, e.count]))
  const flagged = new Set()

  // A landing page most people leave without a second page.
  const landing = pages
    .map((p) => ({ p, starts: entries.get(p.path) || 0 }))
    .filter(({ starts }) => starts >= 8)
    .map(({ p, starts }) => ({ p, starts, rate: Math.round((p.bounces / starts) * 100) }))
    .sort((a, b) => b.p.bounces - a.p.bounces)[0]
  if (landing && landing.rate >= 55) {
    out.push({
      head: `Give ${pageName(landing.p.path)} a clearer next step`,
      detail: 'Most visits that start there end there. Put the strongest project one obvious click away, near the top.',
      why: `${landing.rate}% of the ${landing.starts} visits that start on ${pageName(landing.p.path)} open nothing else.`,
    })
  }

  // The steepest drop in how far a page is read.
  let cliff = null
  for (const p of pages) {
    if (p.timed < 8 || !p.depth) continue
    for (let d = 1; d < 9; d += 1) {
      const drop = Math.round(((p.depth[d - 1] - p.depth[d]) / p.timed) * 100)
      if (drop >= 25 && (!cliff || drop > cliff.drop)) cliff = { p, d, drop }
    }
  }
  if (cliff) {
    const { p, d } = cliff
    const at = (i) => Math.round((p.depth[i] / p.timed) * 100)
    flagged.add(p.path)
    out.push({
      head: `Readers leave ${pageName(p.path)} around the ${d * 10}% mark`,
      detail: 'Look at what sits there: a long block of text, a heavy image, or something that reads like an ending.',
      why: `${at(d - 1)}% of readers reach ${d * 10}% of the page; ${at(d)}% reach ${(d + 1) * 10}%.`,
    })
  }

  // A page that is mostly left half-read.
  const halfRead = pages
    .filter((p) => p.timed >= 8 && p.avgScroll != null && p.avgScroll < 50 && !flagged.has(p.path))
    .sort((a, b) => a.avgScroll - b.avgScroll)[0]
  if (halfRead) {
    out.push({
      head: `Move the best of ${pageName(halfRead.path)} higher`,
      detail: 'Its second half is rarely seen, so the outcome and the strongest visuals belong in the first.',
      why: `Read ${halfRead.avgScroll}% of the way down on average, over ${plural(halfRead.timed, 'reading')}.`,
    })
  }

  // Phones: a real share of visits, but short ones.
  const devices = data.compare?.devices || []
  const desk = devices.find((d) => d.name === 'desktop')
  const phone = devices.find((d) => d.name === 'phone')
  if (desk?.visits >= ENOUGH && phone?.visits >= ENOUGH && phone.visits / n >= 0.2 && times(desk.avgMs, phone.avgMs) >= 1.6) {
    out.push({
      head: 'Walk the site on a phone',
      detail: 'Phone visits are a real share and much shorter. Check the first screen of the page most people land on.',
      why: `${Math.round((phone.visits / n) * 100)}% of visits are on a phone and last ${duration(phone.avgMs)}, against ${duration(desk.avgMs)} on desktop.`,
    })
  }

  // A case study almost nobody reaches.
  const views = pages.reduce((t, p) => t + p.views, 0)
  const hidden = pages
    .filter((p) => p.path.startsWith('/work/') && views >= 40 && p.views / views < 0.06)
    .sort((a, b) => a.views - b.views)[0]
  if (hidden) {
    out.push({
      head: `Lead more people to ${pageName(hidden.path)}`,
      detail: 'Few paths end up there. Link to it from the pages people do read, or move it up the list.',
      why: `${hidden.views} of ${views} page views (${Math.round((hidden.views / views) * 100)}%).`,
    })
  }

  // A case study that is where visits stop.
  const deadEnd = pages
    .filter((p) => p.path.startsWith('/work/') && (exits.get(p.path) || 0) >= 8 && (exits.get(p.path) || 0) / p.views >= 0.5)
    .sort((a, b) => (exits.get(b.path) || 0) - (exits.get(a.path) || 0))[0]
  if (deadEnd) {
    out.push({
      head: `End ${pageName(deadEnd.path)} with somewhere to go`,
      detail: 'A “next project” or a way to get in touch at the bottom keeps a finished reader on the site.',
      why: `${exits.get(deadEnd.path)} of its ${deadEnd.views} views were the last page of the visit.`,
    })
  }

  // Mostly "direct": no way to tell which post or message worked.
  const direct = (data.sources || []).find((x) => x.name === 'direct')
  if (direct && n >= 20 && direct.count / n >= 0.65) {
    out.push({
      head: 'Tag the links you share',
      detail: 'Add ?ref=linkedin (or any short name) to the address when you post or send it, and each visit will say where it came from.',
      why: `${Math.round((direct.count / n) * 100)}% of visits arrive as “direct”, which hides the source.`,
    })
  }

  // The AI: unused, or answering from the built-in fallback.
  const theirs = (data.questions || []).filter((q) => !q.self)
  const fallback = theirs.filter((q) => q.fallback).length
  if (theirs.length >= 5 && fallback / theirs.length >= 0.15) {
    out.push({
      head: 'Check the AI is answering',
      detail: 'These questions got the built-in answer instead of a live one. Vercel → aigrant → Logs will say why.',
      why: `${fallback} of ${theirs.length} questions.`,
    })
  } else if (n >= 30 && (s.askedShare || 0) < 6) {
    out.push({
      head: 'Make the AI easier to try',
      detail: 'Few visitors ask it anything. A more specific suggested prompt on the pages they land on may help.',
      why: `${s.askedShare || 0}% of visits ask a question.`,
    })
  }

  // Nobody takes the last step.
  if (n >= 30 && !(s.resumeVisits || s.emailVisits)) {
    out.push({
      head: 'Bring the ways to reach you closer',
      detail: 'Nobody has downloaded the resume or clicked the email link this month.',
      why: `0 of ${n} visits.`,
    })
  }

  return out.slice(0, 5)
}
