import { useState } from 'react'

// The charts on the private /insights page (Insights.jsx), drawn in plain
// HTML so they need no library and keep to the site's own fonts and tokens.
// One series colour throughout, the site's gold (--viz-series in
// Insights.css, checked against both themes' card surfaces): bar length
// carries the amount, so colour never has to.

// A clean axis: steps of 1, 2 or 5 times a power of ten.
function niceMax(max, ticks = 4) {
  if (max <= 0) return { top: ticks, step: 1 }
  const raw = max / ticks
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw)
  const whole = Math.max(1, Math.round(step))
  return { top: whole * Math.ceil(max / whole), step: whole }
}

const shortDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' })
const longDay = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// Visits per day as columns, oldest on the left. Hovering, or arrow keys once
// the chart has focus, shows the day's figures; the table view lists them all.
export function DailyColumns({ days }) {
  const [active, setActive] = useState(null)
  const [asTable, setAsTable] = useState(false)
  const max = Math.max(...days.map((d) => d.visits), 0)
  const { top, step } = niceMax(max)
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step)
  const total = days.reduce((n, d) => n + d.visits, 0)
  const average = days.length ? total / days.length : 0
  const peak = days.reduce((best, d, i) => (d.visits > (days[best]?.visits ?? -1) ? i : best), 0)
  const shown = active
  // Every seventh day from the newest, so today is always labelled.
  const labelled = new Set(days.map((_, i) => i).filter((i) => (days.length - 1 - i) % 7 === 0))

  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect()
    const i = Math.floor(((e.clientX - box.left) / box.width) * days.length)
    setActive(Math.min(days.length - 1, Math.max(0, i)))
  }
  const onKey = (e) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }
    if (!(e.key in moves)) return
    e.preventDefault()
    setActive((i) => Math.min(days.length - 1, Math.max(0, (i ?? days.length - 1) + moves[e.key])))
  }

  const d = shown == null ? null : days[shown]
  if (!days.length) return <><h2>Visits per day</h2><p className="viz-empty">No visits yet.</p></>
  return (
    <div className="viz-daily">
      <div className="viz-card-head">
        <div>
          <h2>Visits per day</h2>
          <p className="viz-sub">{plural(total, 'visit')} · {average.toFixed(1)} a day on average</p>
        </div>
        <button type="button" className="viz-toggle" aria-pressed={asTable} onClick={() => setAsTable((t) => !t)}>
          {asTable ? 'Show chart' : 'Show table'}
        </button>
      </div>

      {asTable ? (
        <div className="viz-table-wrap">
          <table className="viz-table">
            <caption className="visually-hidden">Visits, questions and clicks out per day, newest first</caption>
            <thead><tr><th scope="col">Day</th><th scope="col">Visits</th><th scope="col">Questions</th><th scope="col">Clicks out</th></tr></thead>
            <tbody>
              {[...days].reverse().map((r) => (
                <tr key={r.day}><th scope="row">{longDay(r.day)}</th><td>{r.visits}</td><td>{r.questions}</td><td>{r.clicks}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="viz-plot-area">
          <div className="viz-yaxis" aria-hidden="true">
            {ticks.map((t) => <span key={t} style={{ bottom: `${(t / top) * 100}%` }}>{t}</span>)}
          </div>
          <div
            className="viz-plot"
            role="img"
            tabIndex={0}
            aria-label={`Visits per day over the last ${days.length} days: ${plural(total, 'visit')}, most on ${longDay(days[peak].day)} with ${days[peak].visits}. Use the arrow keys to read each day, or show the table.`}
            onPointerMove={pick}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive((i) => i ?? days.length - 1)}
            onBlur={() => setActive(null)}
            onKeyDown={onKey}
          >
            {ticks.map((t) => <span key={t} className="viz-grid" style={{ bottom: `${(t / top) * 100}%` }} aria-hidden="true" />)}
            {average > 0 && (
              <span className="viz-ref" style={{ bottom: `${(average / top) * 100}%` }} aria-hidden="true">
                <span className="viz-ref-label">avg {average.toFixed(1)}</span>
              </span>
            )}
            <div className="viz-columns" aria-hidden="true">
              {days.map((r, i) => (
                <span key={r.day} className={`viz-slot${shown === i ? ' is-active' : ''}`}>
                  {r.visits > 0 && (
                    <span className="viz-col" style={{ height: `${(r.visits / top) * 100}%` }}>
                      {i === peak && <span className="viz-cap">{r.visits}</span>}
                    </span>
                  )}
                </span>
              ))}
            </div>
            {d && (
              <div
                className="viz-tip"
                style={{ left: `${((shown + 0.5) / days.length) * 100}%` }}
                data-edge={shown < 4 ? 'start' : shown > days.length - 5 ? 'end' : undefined}
                aria-hidden="true"
              >
                <strong>{plural(d.visits, 'visit')}</strong>
                <span>{longDay(d.day)}</span>
                <span className="viz-tip-more">{plural(d.questions, 'question')} · {plural(d.clicks, 'click')} out</span>
              </div>
            )}
          </div>
          <p className="visually-hidden" aria-live="polite">
            {d ? `${longDay(d.day)}: ${plural(d.visits, 'visit')}, ${plural(d.questions, 'question')}, ${plural(d.clicks, 'click')} out` : ''}
          </p>
          <div className="viz-xaxis" aria-hidden="true">
            {days.map((r, i) => (
              <span key={r.day}>{labelled.has(i) ? shortDay(r.day) : ''}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// Ranked bars: one row per item, largest first, the count at the bar's tip.
// Long lists show their top rows and open to the rest.
export function RankedBars({ rows, name = (r) => r.name, empty = 'Nothing yet.', limit = 6, label }) {
  const [open, setOpen] = useState(false)
  if (!rows?.length) return <p className="viz-empty">{empty}</p>
  const max = Math.max(...rows.map((r) => r.count), 1)
  const shown = open ? rows : rows.slice(0, limit)
  return (
    <>
      <ul className="viz-ranked" aria-label={label}>
        {shown.map((r) => (
          <li key={r.name}>
            <span className="viz-ranked-name">{name(r)}</span>
            <span className="viz-ranked-bar">
              <span className="viz-bar" style={{ '--share': r.count / max }} aria-hidden="true" />
              <span className="viz-value">{r.count}</span>
            </span>
          </li>
        ))}
      </ul>
      {rows.length > limit && (
        <button type="button" className="viz-more" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? 'Show fewer' : `Show all ${rows.length}`}
        </button>
      )}
    </>
  )
}

// One share against its whole: a thin gold fill on a paler gold track.
export function Meter({ value, label }) {
  const v = Math.max(0, Math.min(100, Number(value) || 0))
  return (
    <span className="viz-meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} aria-label={label}>
      <span style={{ width: `${v}%` }} />
    </span>
  )
}

// A heatmap as a real table: one hue, paler for less and stronger for more,
// in five steps, with the figure printed in every cell so nothing depends on
// telling two shades apart. `max` is the value that earns the strongest step.
export function HeatTable({ caption, corner, cols, rows, max, format = (v) => v, describe }) {
  const step = (v) => (v > 0 && max > 0 ? Math.min(5, Math.max(1, Math.ceil((v / max) * 5))) : 0)
  return (
    <div className="viz-heat-wrap">
      <table className="viz-heat">
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col"><span className={corner ? undefined : 'visually-hidden'}>{corner || 'Row'}</span></th>
            {cols.map((c) => <th scope="col" key={c}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              {r.cells.map((v, i) => (
                <td key={cols[i]} data-step={step(v)} title={describe ? describe(r, i, v) : undefined}>
                  {v > 0 ? format(v) : <span className="visually-hidden">0</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="viz-heat-scale" aria-hidden="true">
        Fewer
        {[1, 2, 3, 4, 5].map((s) => <span key={s} data-step={s} />)}
        More
      </p>
    </div>
  )
}

// One visit at a glance: a thin bar cut into its pages, each as wide as the
// time spent on it. The sentence beside it says the same in words.
export function SessionStrip({ steps }) {
  const views = (steps || []).filter((s) => s.t === 'page')
  const total = views.reduce((n, s) => n + s.ms, 0)
  if (!views.length) return null
  return (
    <span className="viz-strip" aria-hidden="true">
      {views.map((s, i) => <span key={i} style={{ flexGrow: total ? Math.max(s.ms / total, 0.04) : 1 }} />)}
    </span>
  )
}
