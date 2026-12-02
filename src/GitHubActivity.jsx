import { useEffect, useState } from 'react'
import { GITHUB_ACTIVITY_URL } from './config'

// The contribution calendar from Grant's public GitHub profile, drawn here
// rather than embedded: the data comes from this site's own server
// (api/github-activity.js), so no third-party script runs on the page.
//
// It sits in the bio card, under the GitHub link (Grant's canvas, 2026-12-02):
// the whole year at a glance, small. Three states, each honest about itself:
// while loading it holds its place with an empty year; loaded, it shows the
// year; if the read fails, it steps aside and the GitHub link still stands.

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const utc = (iso) => new Date(`${iso}T00:00:00Z`)

// Days → columns of seven, Sunday first, the way GitHub draws them.
function toWeeks(days) {
  const weeks = []
  let week = new Array(7).fill(null)
  for (const day of days) {
    const weekday = utc(day.date).getUTCDay()
    if (weekday === 0 && week.some(Boolean)) { weeks.push(week); week = new Array(7).fill(null) }
    week[weekday] = day
  }
  if (week.some(Boolean)) weeks.push(week)
  return weeks
}

// A month is labelled over the first column that starts in it. The very first
// column is skipped when its month changes straight away (the labels collide).
function monthLabels(weeks) {
  const monthOf = (week) => utc(week.find(Boolean).date).getUTCMonth()
  return weeks.map((week, i) => {
    const month = monthOf(week)
    if (i === 0) return weeks[1] && monthOf(weeks[1]) === month ? MONTHS[month] : null
    return monthOf(weeks[i - 1]) !== month ? MONTHS[month] : null
  })
}

const describe = (day) => {
  const when = utc(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
  if (day.count === null) return when
  return `${day.count === 0 ? 'No' : day.count} contribution${day.count === 1 ? '' : 's'} on ${when}`
}

// What the card shows before the data lands: a year of empty days.
const PLACEHOLDER_WEEKS = Array.from({ length: 53 }, () => new Array(7).fill({ level: 0, placeholder: true }))

export default function GitHubActivity() {
  const [activity, setActivity] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let live = true
    fetch(GITHUB_ACTIVITY_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((data) => {
        if (!live) return
        if (data?.success && data.activity?.days?.length) setActivity(data.activity)
        else setFailed(true)
      })
      .catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [])

  if (failed) return null

  const weeks = activity ? toWeeks(activity.days) : PLACEHOLDER_WEEKS
  const labels = activity ? monthLabels(weeks) : []
  const total = activity && typeof activity.total === 'number' ? activity.total.toLocaleString() : null

  return (
    <div
      className={`gh-mini${activity ? ' gh-ready' : ''}`}
      role="img"
      aria-busy={!activity}
      aria-label={total ? `GitHub contribution calendar: ${total} contributions in the last year` : 'GitHub contribution calendar, loading'}
      title={total ? `${total} contributions in the last year` : undefined}
    >
      <div className="gh-weeks" aria-hidden="true">
        {weeks.map((week, w) => (
          <div key={w} className="gh-week" style={{ '--w': w }}>
            {labels[w] && <span className="gh-month">{labels[w]}</span>}
            {week.map((day, d) => (
              day
                ? <span key={d} className={`gh-cell gh-l${day.level}`} title={day.placeholder ? undefined : describe(day)} />
                : <span key={d} className="gh-cell gh-none" />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
