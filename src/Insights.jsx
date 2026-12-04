import { useState } from 'react'
import './Insights.css'
import { markAsGrant } from './track.js'

// Grant's private page: what visitors asked the chat, and what they clicked
// out of the site (api/insights.js). Not linked from anywhere and kept out of
// search (vercel.json). The passcode is INSIGHTS_KEY, which Grant sets himself
// in Vercel; it is held only in this page's memory, never stored.

const ERRORS = {
  wrong_key: 'That passcode isn’t right.',
  too_many: 'Too many tries. Wait 15 minutes and try again.',
  no_key: 'No passcode is set yet. Add INSIGHTS_KEY in Vercel → aigrant → Settings → Environment Variables, then redeploy.',
  no_store: 'The database isn’t connected yet. Connect Upstash for Redis in Vercel → aigrant → Storage, then redeploy.',
  read_failed: 'The database didn’t answer. Try again in a minute.',
}

const VIA = { typed: 'typed', prompt: 'suggested prompt', page: 'from the page' }

// Click counts, named for people.
function label(name) {
  if (name === 'question') return 'Questions asked'
  if (name === 'email') return 'Email link'
  if (name === 'resume-pdf') return 'Resume PDF'
  if (name.startsWith('out:')) return name.slice(4)
  return name
}

// The answer as stored keeps its [[source]] markers; shown as plain [source].
const readable = (text) => String(text || '').replace(/\[\[([^\]]+)\]\]/g, (_, ids) => `[${ids.split(',').join(', ')}]`)

const when = (iso) => new Date(iso).toLocaleString(undefined, {
  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
})

function sum(days, pick) {
  return days.reduce((n, d) => n + Object.entries(d.counts)
    .filter(([k]) => pick(k)).reduce((m, [, v]) => m + Number(v || 0), 0), 0)
}

export default function Insights() {
  const [key, setKey] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [showMine, setShowMine] = useState(false)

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
      // Whoever holds the passcode is Grant: this browser's clicks and
      // questions are marked as his from now on, so they can be set aside.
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

  const questions = data.questions.filter((q) => showMine || !q.self)
  const mineCount = data.questions.filter((q) => q.self).length
  const clicks = Object.entries(data.days.reduce((all, d) => {
    for (const [k, v] of Object.entries(d.counts)) if (k !== 'question') all[k] = (all[k] || 0) + Number(v || 0)
    return all
  }, {})).sort((a, b) => b[1] - a[1])

  const tiles = [
    { label: 'Questions', value: sum(data.days, (k) => k === 'question') },
    { label: 'Clicks out', value: sum(data.days, (k) => k.startsWith('out:')) },
    { label: 'Email link', value: sum(data.days, (k) => k === 'email') },
    { label: 'Resume PDF', value: sum(data.days, (k) => k === 'resume-pdf') },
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
      <p className="insights-note">Page views and where visitors come from are in Vercel → aigrant → Analytics. This page shows what that can’t: the questions asked and the links clicked. Your own are left out of the counts.</p>

      <div className="insights-tiles">
        {tiles.map((t) => (
          <div className="insights-tile" key={t.label}>
            <span className="insights-tile-value">{t.value}</span>
            <span className="insights-tile-label">{t.label}</span>
          </div>
        ))}
      </div>

      <section className="insights-section">
        <h2>Clicks</h2>
        {clicks.length === 0
          ? <p className="insights-empty">No clicks yet.</p>
          : (
            <ul className="insights-clicks">
              {clicks.map(([name, n]) => (
                <li key={name}><span>{label(name)}</span><span className="insights-count">{n}</span></li>
              ))}
            </ul>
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
                      q.page,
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
