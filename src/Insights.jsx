import { useEffect, useState } from 'react'
import './Insights.css'
import { isGrant, markAsGrant } from './track.js'
import { caseStudies } from './caseStudies'
import { DailyColumns, Meter, RankedBars } from './InsightsCharts.jsx'

// Grant's private page (api/insights.js): how visitors use the site over the
// last 30 days, as one dashboard. The figures up top, visits per day, then
// pages, where visitors come from and go, and the recent visits and questions
// in one panel with tabs.
//
// Only Grant gets in. The passcode (INSIGHTS_KEY, set by Grant in Vercel) is
// typed once per browser; the server then keeps that browser signed in with
// a cookie this page's code can't read. To anyone else /insights is the
// site's ordinary "page not found". On a browser of Grant's (one that has
// opened this page before) a signed-out visit shows the passcode box; on a
// new device, /insights#unlock does. Kept out of search (vercel.json).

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
const countOf = (rows, key) => rows?.find((r) => r.name === key)?.count || 0

// The server's per-day list is newest first; the chart reads oldest first.
function daily(days) {
  return [...(days || [])].reverse().map((d) => {
    const counts = Object.entries(d.counts || {})
    return {
      day: d.day,
      visits: d.visits || 0,
      questions: Number(d.counts?.question || 0),
      clicks: counts.filter(([k]) => k !== 'question').reduce((n, [, v]) => n + Number(v || 0), 0),
    }
  })
}

async function ask(body) {
  const response = await fetch('/api/insights', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = response.status === 204 ? {} : await response.json().catch(() => ({}))
  return { status: response.status, ok: response.ok, data }
}

function Tile({ label, value, share, note }) {
  return (
    <div className="insights-tile">
      <span className="insights-tile-label">{label}</span>
      <span className="insights-tile-value">{value}</span>
      {share != null && <Meter value={share} label={`${label}: ${Math.round(share)}%`} />}
      {note && <span className="insights-tile-note">{note}</span>}
    </div>
  )
}

// Every page in one table: how often it was opened, how many visits started
// or ended there, the time on it and how far down it was read.
function PagesTable({ pages, entries, exits }) {
  if (!pages?.length) return <p className="viz-empty">No visits yet.</p>
  const max = Math.max(...pages.map((p) => p.views), 1)
  return (
    <div className="insights-pages" role="table" aria-label="Pages">
      <div className="insights-pages-row insights-pages-head" role="row">
        <span role="columnheader">Page</span>
        <span role="columnheader">Views</span>
        <span role="columnheader">Started here</span>
        <span role="columnheader">Left from here</span>
        <span role="columnheader">Avg time</span>
        <span role="columnheader">Read</span>
      </div>
      {pages.map((p) => (
        <div className="insights-pages-row" role="row" key={p.path}>
          <span role="cell" className="insights-pages-name">{pageName(p.path)}</span>
          <span role="cell" className="insights-pages-views">
            <span className="viz-bar" style={{ '--share': p.views / max }} aria-hidden="true" />
            <span className="viz-value">{p.views}</span>
          </span>
          <span role="cell" data-label="started">{countOf(entries, p.path)}</span>
          <span role="cell" data-label="left">{countOf(exits, p.path)}</span>
          <span role="cell" data-label="on page">{duration(p.avgMs)}</span>
          <span role="cell" className="insights-pages-read" data-label="read">
            {p.avgScroll == null ? '–' : (
              <>
                <Meter value={p.avgScroll} label={`${pageName(p.path)}: read ${p.avgScroll}% of the way down`} />
                <span>{p.avgScroll}%</span>
              </>
            )}
          </span>
        </div>
      ))}
    </div>
  )
}

function Visit({ v }) {
  const pages = v.steps.filter((s) => s.t === 'page')
  const total = pages.reduce((n, s) => n + s.ms, 0)
  const asked = v.steps.filter((s) => s.t === 'ask').length
  return (
    <li className="insights-item">
      <details>
        <summary>
          <span className="insights-item-title">{v.place || 'Unknown place'}</span>
          <span className="insights-item-meta">
            {[v.start && when(v.start), `from ${v.source}`, v.device, plural(pages.length, 'page'), duration(total)].filter(Boolean).join(' · ')}
            {asked > 0 && <span className="insights-tag">asked {asked}</span>}
            {v.returning && <span className="insights-tag">came back</span>}
          </span>
        </summary>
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
      </details>
    </li>
  )
}

function Question({ q }) {
  return (
    <li className="insights-item">
      <details>
        <summary>
          <span className="insights-item-title">{q.q}</span>
          <span className="insights-item-meta">
            {[when(q.at), q.page && pageName(q.page), VIA[q.via], q.turn > 1 && `follow-up ${q.turn - 1}`, q.country].filter(Boolean).join(' · ')}
            {q.fallback && <span className="insights-tag">built-in answer</span>}
            {q.env && <span className="insights-tag">{q.env}</span>}
            {q.self && <span className="insights-tag">you</span>}
          </span>
        </summary>
        <p className="insights-a">{readable(q.a)}</p>
      </details>
    </li>
  )
}

// Recent visits and questions share one panel, a tab each, ten at a time.
function Activity({ journeys, questions }) {
  const [tab, setTab] = useState('visits')
  const [shown, setShown] = useState(10)
  const [showMine, setShowMine] = useState(false)
  const theirs = questions.filter((q) => showMine || !q.self)
  const mine = questions.filter((q) => q.self).length
  const rows = tab === 'visits' ? journeys : theirs
  const pickTab = (t) => { setTab(t); setShown(10) }
  return (
    <section className="insights-card insights-span-12" aria-labelledby="insights-activity">
      <div className="viz-card-head">
        <h2 id="insights-activity">Recent activity</h2>
        <div className="insights-tabs" role="group" aria-label="Show">
          <button type="button" aria-pressed={tab === 'visits'} onClick={() => pickTab('visits')}>
            Visits <span className="insights-count">{journeys.length}</span>
          </button>
          <button type="button" aria-pressed={tab === 'questions'} onClick={() => pickTab('questions')}>
            Questions <span className="insights-count">{theirs.length}</span>
          </button>
        </div>
      </div>
      {tab === 'questions' && mine > 0 && (
        <label className="insights-toggle">
          <input type="checkbox" checked={showMine} onChange={(e) => setShowMine(e.target.checked)} />
          Show mine ({mine})
        </label>
      )}
      {rows.length === 0
        ? <p className="viz-empty">{tab === 'visits' ? 'No visits yet.' : 'No questions yet.'}</p>
        : (
          <ol className="insights-items">
            {tab === 'visits'
              ? rows.slice(0, shown).map((v) => <Visit key={v.id} v={v} />)
              : rows.slice(0, shown).map((q, i) => <Question key={`${q.at}-${i}`} q={q} />)}
          </ol>
        )}
      {rows.length > shown && (
        <button type="button" className="viz-more" onClick={() => setShown((n) => n + 10)}>
          Show {Math.min(10, rows.length - shown)} more
        </button>
      )}
    </section>
  )
}

function Dashboard({ data, loading, error, onRefresh, onSignOut }) {
  const s = data.summary || {}
  const days = daily(data.days)
  const questionCount = days.reduce((n, d) => n + d.questions, 0)
  const clickCount = days.reduce((n, d) => n + d.clicks, 0)
  const clicks = Object.entries((data.days || []).reduce((all, d) => {
    for (const [k, v] of Object.entries(d.counts || {})) if (k !== 'question') all[k] = (all[k] || 0) + Number(v || 0)
    return all
  }, {})).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))
  const deviceTotal = (data.devices || []).reduce((n, d) => n + d.count, 0)
  const multiPage = s.visits ? 100 - s.onePageShare : 0

  return (
    <main className={`insights${loading ? ' is-loading' : ''}`} aria-busy={loading}>
      <div className="insights-head">
        <div>
          <p className="insights-kicker">Private · last 30 days</p>
          <h1 className="insights-title">Insights</h1>
        </div>
        <div className="insights-actions">
          <button type="button" className="insights-button" onClick={onRefresh} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
          <button type="button" className="insights-button insights-button-quiet" onClick={onSignOut}>Sign out</button>
        </div>
      </div>
      {error && <p className="insights-error" role="alert">{error}</p>}

      <div className="insights-grid">
        <section className="insights-tiles insights-span-12" aria-label="The month in figures">
          <Tile label="Visits" value={s.visits ?? 0} note={s.sampled ? 'the latest 600' : null} />
          <Tile label="Average visit" value={duration(s.avgVisitMs)} />
          <Tile label="Read more than one page" value={`${multiPage}%`} share={multiPage} />
          <Tile label="Came back" value={`${s.returningShare ?? 0}%`} share={s.returningShare ?? 0} />
          <Tile label="Asked the AI" value={`${s.askedShare ?? 0}%`} share={s.askedShare ?? 0} note={plural(questionCount, 'question')} />
          <Tile label="Clicked out" value={`${s.clickedShare ?? 0}%`} share={s.clickedShare ?? 0} note={plural(clickCount, 'click')} />
        </section>

        <section className="insights-card insights-span-8" aria-label="Visits per day">
          <DailyColumns days={days} />
        </section>

        <section className="insights-card insights-span-4" aria-labelledby="insights-devices">
          <h2 id="insights-devices">Devices</h2>
          {!deviceTotal ? <p className="viz-empty">No visits yet.</p> : (
            <ul className="insights-meters">
              {data.devices.map((d) => {
                const share = Math.round((d.count / deviceTotal) * 100)
                return (
                  <li key={d.name}>
                    <span className="insights-meters-name">{d.name}</span>
                    <span className="insights-meters-value">{share}%</span>
                    <Meter value={share} label={`${d.name}: ${share}% of visits`} />
                  </li>
                )
              })}
            </ul>
          )}
          <h2 className="insights-card-subhead">Where they are</h2>
          <RankedBars rows={data.places} limit={5} label="Places" />
        </section>

        <section className="insights-card insights-span-8" aria-labelledby="insights-pages">
          <div className="viz-card-head">
            <h2 id="insights-pages">Pages</h2>
            <p className="viz-sub">“Read” is how far down visitors got, on average.</p>
          </div>
          <PagesTable pages={data.pages} entries={data.entries} exits={data.exits} />
        </section>

        <section className="insights-card insights-span-4" aria-labelledby="insights-sources">
          <h2 id="insights-sources">Where they come from</h2>
          <RankedBars rows={data.sources} label="Sources" />
          <p className="viz-sub">“direct” is a typed address, a bookmark, or a link in an app or email.</p>
        </section>

        <section className="insights-card insights-span-6" aria-labelledby="insights-moves">
          <h2 id="insights-moves">Where they go next</h2>
          <RankedBars rows={data.moves} name={(r) => move(r.name)} empty="No one has moved between pages yet." label="Moves between pages" />
        </section>

        <section className="insights-card insights-span-6" aria-labelledby="insights-clicks">
          <h2 id="insights-clicks">Clicks out</h2>
          <RankedBars rows={clicks} name={(r) => clickName(r.name)} empty="No clicks yet." label="Clicks out" />
        </section>

        <Activity journeys={data.journeys || []} questions={data.questions || []} />
      </div>

      <p className="insights-note">
        Counted on this site without cookies; your own visits are left out. Time is time the page was on screen.
        Days run midnight to midnight UTC (4 pm in Vancouver).
        {s.sampled && ' Busy month: figures come from the most recent 600 visits.'}
        {' '}Vercel → aigrant → Analytics keeps its own count, which also covers the weeks before this page.
      </p>
    </main>
  )
}

export default function Insights({ notFound }) {
  // checking → open (Grant, signed in) | locked (the passcode box) | hidden (the 404)
  const [state, setState] = useState('checking')
  const [data, setData] = useState(null)
  const [key, setKey] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const show = (body) => {
    markAsGrant()
    setData(body)
    setState('open')
  }

  // First, ask the server whether this browser is already signed in.
  useEffect(() => {
    let live = true
    ask({}).then(({ ok, status, data: body }) => {
      if (!live) return
      if (ok) { show(body); return }
      if (!(isGrant() || window.location.hash === '#unlock')) { setState('hidden'); return }
      if (status !== 401) setError(ERRORS[body.error] || `The server answered ${status}.`)
      setState('locked')
    }).catch(() => {
      if (!live) return
      if (!isGrant()) { setState('hidden'); return }
      setError('Couldn’t reach the server. Try again.')
      setState('locked')
    })
    return () => { live = false }
  }, [])

  // The tab is named only once the visitor is known to be Grant.
  useEffect(() => {
    if (state === 'open' || state === 'locked') document.title = 'Insights · Grant Zou'
  }, [state])

  const run = async (body) => {
    setLoading(true)
    setError(null)
    try {
      const result = await ask(body)
      if (result.ok) { show(result.data); return }
      if (result.data.error === 'locked') { setData(null); setState('locked'); return }
      setError(ERRORS[result.data.error] || `The server answered ${result.status}.`)
    } catch {
      setError('Couldn’t reach the server. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const signOut = async () => {
    await ask({ signOut: true }).catch(() => {})
    setData(null)
    setKey('')
    setState('locked')
  }

  if (state === 'checking') return null
  if (state === 'hidden') return notFound()

  if (state === 'locked' || !data) {
    return (
      <main className="insights insights-locked">
        <p className="insights-kicker">Private</p>
        <h1 className="insights-title">Insights</h1>
        <form className="insights-lock" onSubmit={(e) => { e.preventDefault(); if (key) run({ key }) }}>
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
            <button type="submit" className="insights-button insights-button-primary" disabled={!key || loading}>{loading ? 'Opening…' : 'Open'}</button>
          </div>
          <p className="insights-hint">This browser stays signed in for 30 days.</p>
          {error && <p className="insights-error" role="alert">{error}</p>}
        </form>
      </main>
    )
  }

  return <Dashboard data={data} loading={loading} error={error} onRefresh={() => run({})} onSignOut={signOut} />
}
