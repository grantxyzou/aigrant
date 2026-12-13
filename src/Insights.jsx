import { useState } from 'react'
import './Insights.css'
import { markAsGrant } from './track.js'
import { caseStudies } from './caseStudies'

// Grant's private page (api/insights.js): how visitors use the site over the
// last 30 days. How long they stay on each page and how far they read, where
// they come from and roughly where they are, how they move between pages, each
// recent visit step by step, what they ask the chat and what they click out to.
// Not linked from anywhere and kept out of search (vercel.json). The passcode
// is INSIGHTS_KEY, which Grant sets himself in Vercel; it is held only in this
// page's memory, never stored.

const ERRORS = {
  wrong_key: 'That passcode isn’t right.',
  too_many: 'Too many tries. Wait 15 minutes and try again.',
  no_key: 'No passcode is set yet. Add INSIGHTS_KEY in Vercel → aigrant → Settings → Environment Variables, then redeploy.',
  no_store: 'The database isn’t connected yet. Connect Upstash for Redis in Vercel → aigrant → Storage, then redeploy.',
  read_failed: 'The database didn’t answer. Try again in a minute.',
}

const VIA = { typed: 'typed', prompt: 'suggested prompt', page: 'from the page' }

// A page's name, as the site's own navigation calls it.
function pageName(path) {
  if (!path || path === '/') return 'Home'
  if (path === '/about') return 'About'
  // Before 2026-12-13 the resume had its own page; Home is the resume now.
  if (path === '/resume') return 'Resume (old page)'
  const slug = path.split('/')[2]
  const cs = caseStudies[slug]
  return cs ? (cs.navLabel || cs.title) : path
}

// Click counts, named for people.
function clickName(name) {
  if (name === 'question') return 'Questions asked'
  if (name === 'email') return 'Email link'
  if (name === 'resume-pdf') return 'Resume PDF'
  if (name.startsWith('out:')) return name.slice(4)
  return name
}

const move = (name) => name.split(' → ').map(pageName).join(' → ')

// The answer as stored keeps its [[source]] markers; shown as plain [source].
const readable = (text) => String(text || '').replace(/\[\[([^\]]+)\]\]/g, (_, ids) => `[${ids.split(',').join(', ')}]`)

const when = (at) => new Date(at).toLocaleString(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
})

// 75000 → "1m 15s"; under a second, "–".
function duration(ms) {
  const s = Math.round((ms || 0) / 1000)
  if (s < 1) return '–'
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  return s % 60 ? `${m}m ${s % 60}s` : `${m}m`
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

function sum(days, pick) {
  return days.reduce((n, d) => n + Object.entries(d.counts)
    .filter(([k]) => pick(k)).reduce((m, [, v]) => m + Number(v || 0), 0), 0)
}

// A ranked list with a bar behind each row, its length the share of the top row.
function Ranked({ rows, name = (r) => r.name, empty = 'Nothing yet.' }) {
  if (!rows?.length) return <p className="insights-empty">{empty}</p>
  const max = Math.max(...rows.map((r) => r.count), 1)
  return (
    <ul className="insights-list">
      {rows.map((r) => (
        <li key={r.name}>
          <span className="insights-bar" style={{ width: `${(r.count / max) * 100}%` }} aria-hidden="true" />
          <span className="insights-list-name">{name(r)}</span>
          <span className="insights-count">{r.count}</span>
        </li>
      ))}
    </ul>
  )
}

function Journey({ v }) {
  const pages = v.steps.filter((s) => s.t === 'page')
  const total = pages.reduce((n, s) => n + s.ms, 0)
  return (
    <li className="insights-q insights-journey">
      <p className="insights-q-text">{v.place || 'Unknown place'}</p>
      <p className="insights-q-meta">
        {[v.start && when(v.start), `from ${v.source}`, v.device, duration(total)].filter(Boolean).join(' · ')}
        {v.returning && <span className="insights-tag">came back</span>}
      </p>
      <ol className="insights-steps">
        {v.steps.map((s, i) => (
          <li key={i} className={`insights-step insights-step-${s.t}`}>
            {s.t === 'page' && (
              <>
                <span className="insights-step-name">{pageName(s.path)}</span>
                <span className="insights-step-meta">{duration(s.ms)}{s.ms > 0 && s.scroll ? ` · read ${s.scroll}%` : ''}</span>
              </>
            )}
            {s.t === 'ask' && <span className="insights-step-name">Asked “{s.q}”</span>}
            {s.t === 'click' && <span className="insights-step-name">Clicked {clickName(s.name)}</span>}
          </li>
        ))}
      </ol>
    </li>
  )
}

export default function Insights() {
  const [key, setKey] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showMine, setShowMine] = useState(false)
  const [journeysShown, setJourneysShown] = useState(20)

  const load = async (e) => {
    e?.preventDefault()
    if (!key) return
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(ERRORS[body.error] || `The server answered ${response.status}.`)
      // Whoever holds the passcode is Grant: nothing this browser does is
      // counted from now on, and its questions are marked as his.
      markAsGrant()
      setData(body)
    } catch (err) {
      setError(err.message || 'Couldn’t load. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!data) {
    return (
      <main className="insights">
        <p className="insights-kicker">Private</p>
        <h1 className="insights-title">Insights</h1>
        <form className="insights-lock" onSubmit={load}>
          <label htmlFor="insights-key">Passcode</label>
          <div className="insights-lock-row">
            <input
              id="insights-key"
              type="password"
              autoComplete="current-password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              autoFocus
            />
            <button type="submit" disabled={!key || loading}>{loading ? 'Opening…' : 'Open'}</button>
          </div>
          {error && <p className="insights-error" role="alert">{error}</p>}
        </form>
      </main>
    )
  }

  const s = data.summary || {}
  const questions = data.questions.filter((q) => showMine || !q.self)
  const mineCount = data.questions.filter((q) => q.self).length
  const clicks = Object.entries(data.days.reduce((all, d) => {
    for (const [k, v] of Object.entries(d.counts)) if (k !== 'question') all[k] = (all[k] || 0) + Number(v || 0)
    return all
  }, {})).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))

  const tiles = [
    { label: 'Visits', value: s.visits ?? 0 },
    { label: 'Average visit', value: duration(s.avgVisitMs) },
    { label: 'Read more than one page', value: `${s.visits ? 100 - s.onePageShare : 0}%` },
    { label: 'Came back', value: `${s.returningShare ?? 0}%` },
    { label: 'Asked the AI', value: `${s.askedShare ?? 0}%`, note: plural(sum(data.days, (k) => k === 'question'), 'question') },
    { label: 'Clicked out', value: `${s.clickedShare ?? 0}%`, note: plural(sum(data.days, (k) => k !== 'question'), 'click') },
  ]

  return (
    <main className="insights">
      <div className="insights-head">
        <div>
          <p className="insights-kicker">Private · last 30 days</p>
          <h1 className="insights-title">Insights</h1>
        </div>
        <button className="insights-refresh" onClick={load} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
      </div>
      {error && <p className="insights-error" role="alert">{error}</p>}
      <p className="insights-note">
        Counted on this site since tracking started, without cookies. Time is time the page was on screen. Your own visits are left out.
        {s.sampled && ' Busy month: figures come from the most recent 600 visits.'}
        {' '}Vercel → aigrant → Analytics keeps its own count, which also covers the weeks before this page.
      </p>

      <div className="insights-tiles">
        {tiles.map((t) => (
          <div className="insights-tile" key={t.label}>
            <span className="insights-tile-value">{t.value}</span>
            <span className="insights-tile-label">{t.label}</span>
            {t.note && <span className="insights-tile-note">{t.note}</span>}
          </div>
        ))}
      </div>

      <section className="insights-section">
        <h2>Pages</h2>
        {!data.pages?.length
          ? <p className="insights-empty">No visits yet.</p>
          : (
            <div className="insights-table" role="table" aria-label="Pages">
              <div className="insights-row insights-row-head" role="row">
                <span role="columnheader">Page</span>
                <span role="columnheader">Views</span>
                <span role="columnheader">Avg time</span>
                <span role="columnheader">Read</span>
              </div>
              {data.pages.map((p) => (
                <div className="insights-row" role="row" key={p.path}>
                  <span role="cell">{pageName(p.path)}</span>
                  <span role="cell">{p.views}</span>
                  <span role="cell">{duration(p.avgMs)}</span>
                  <span role="cell">{p.avgScroll == null ? '–' : `${p.avgScroll}%`}</span>
                </div>
              ))}
            </div>
          )}
        <p className="insights-hint">“Read” is how far down the page visitors got, on average.</p>
      </section>

      <section className="insights-section">
        <h2>How they move</h2>
        <div className="insights-columns">
          <div>
            <h3>First page</h3>
            <Ranked rows={data.entries} name={(r) => pageName(r.name)} />
          </div>
          <div>
            <h3>Then went to</h3>
            <Ranked rows={data.moves} name={(r) => move(r.name)} empty="No one has moved between pages yet." />
          </div>
          <div>
            <h3>Last page</h3>
            <Ranked rows={data.exits} name={(r) => pageName(r.name)} />
          </div>
        </div>
      </section>

      <section className="insights-section">
        <div className="insights-columns insights-columns-2">
          <div>
            <h2>Where they come from</h2>
            <Ranked rows={data.sources} />
            <p className="insights-hint">“direct” is a typed address, a bookmark, or a link in an app or email.</p>
          </div>
          <div>
            <h2>Where they are</h2>
            <Ranked rows={data.places} />
            <h3 className="insights-subhead">Devices</h3>
            <Ranked rows={data.devices} />
          </div>
        </div>
      </section>

      <section className="insights-section">
        <h2>Clicks out</h2>
        <Ranked rows={clicks} name={(r) => clickName(r.name)} empty="No clicks yet." />
      </section>

      <section className="insights-section">
        <h2>Visits <span className="insights-count">{data.journeys?.length || 0}</span></h2>
        {!data.journeys?.length
          ? <p className="insights-empty">No visits yet.</p>
          : (
            <>
              <ol className="insights-questions">
                {data.journeys.slice(0, journeysShown).map((v) => <Journey key={v.id} v={v} />)}
              </ol>
              {data.journeys.length > journeysShown && (
                <button className="insights-more" onClick={() => setJourneysShown((n) => n + 20)}>Show more visits</button>
              )}
            </>
          )}
      </section>

      <section className="insights-section">
        <div className="insights-section-head">
          <h2>What people asked <span className="insights-count">{questions.length}</span></h2>
          {mineCount > 0 && (
            <label className="insights-toggle">
              <input type="checkbox" checked={showMine} onChange={(e) => setShowMine(e.target.checked)} />
              Show mine ({mineCount})
            </label>
          )}
        </div>
        {questions.length === 0
          ? <p className="insights-empty">No questions yet.</p>
          : (
            <ol className="insights-questions">
              {questions.map((q, i) => (
                <li key={`${q.at}-${i}`} className="insights-q">
                  <p className="insights-q-text">{q.q}</p>
                  <p className="insights-q-meta">
                    {[
                      when(q.at),
                      q.page && pageName(q.page),
                      VIA[q.via],
                      q.turn > 1 && `follow-up ${q.turn - 1}`,
                      q.country,
                    ].filter(Boolean).join(' · ')}
                    {q.fallback && <span className="insights-tag">built-in answer</span>}
                    {q.env && <span className="insights-tag">{q.env}</span>}
                    {q.self && <span className="insights-tag">you</span>}
                  </p>
                  <details>
                    <summary>Answer</summary>
                    <p className="insights-a">{readable(q.a)}</p>
                  </details>
                </li>
              ))}
            </ol>
          )}
      </section>
    </main>
  )
}
