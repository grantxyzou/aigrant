// How visitors use the site, for Grant's private /insights page:
//  - each visit: the pages opened, how long each was on screen and how far it
//    was read, where the visit came from (api/visit.js)
//  - clicks out of the site: other sites, the email link, the resume PDF
//    (api/track.js)
// A visit is one browser tab: its id lives in sessionStorage and is gone when
// the tab closes. No cookies; nothing follows a visitor from one visit to the
// next except a "has been here before" flag. Everything goes with sendBeacon,
// so it is sent even as the page is left and never slows anything down.

const RESUME_PDF = /\.pdf($|\?)/i
const ME = 'insights:me'
const VISIT = 'visit:id'
const SEEN = 'visit:seen'

// A browser that has opened /insights is Grant's: nothing it does is counted,
// and its chat questions are marked as his. Kept in this browser only.
export function markAsGrant() {
  try { localStorage.setItem(ME, '1') } catch { /* private window: nothing kept */ }
}
export function isGrant() {
  try { return localStorage.getItem(ME) === '1' } catch { return false }
}

const newId = () => (crypto.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`)

// This tab's visit id, made on first use.
export function visitId() {
  try {
    let id = sessionStorage.getItem(VISIT)
    if (!id) { id = newId(); sessionStorage.setItem(VISIT, id) }
    return id
  } catch { return null }
}

function send(url, data) {
  if (isGrant()) return
  const body = JSON.stringify(data)
  try {
    if (!navigator.sendBeacon?.(url, body)) {
      fetch(url, { method: 'POST', body, keepalive: true }).catch(() => {})
    }
  } catch { /* counting must never break the page */ }
}

export function track(name) {
  send('/api/track', { name, visit: visitId() })
}

// What a link is, as a count's name, or null for a link within the site.
export function linkEvent(anchor) {
  const href = anchor.getAttribute('href') || ''
  if (href.startsWith('mailto:')) return 'email'
  let url
  try { url = new URL(href, window.location.href) } catch { return null }
  if (url.origin === window.location.origin) return RESUME_PDF.test(url.pathname) ? 'resume-pdf' : null
  if (!/^https?:$/.test(url.protocol)) return null
  return `out:${url.hostname.replace(/^www\./, '')}`
}

// ---- Pages and time on them -------------------------------------------------

const page = { path: null, visibleSince: 0, ms: 0, scroll: 0 }

const scrolledTo = () => {
  const doc = document.documentElement
  const seen = (window.scrollY + window.innerHeight) / Math.max(doc.scrollHeight, 1)
  return Math.min(100, Math.round(seen * 100))
}

// Reports the time the current page has been on screen since the last report.
function flushTime() {
  if (!page.path) return
  // Where the reader is now counts too: a page shorter than the screen is
  // read in full without a single scroll.
  page.scroll = Math.max(page.scroll, scrolledTo())
  const ms = page.ms + (page.visibleSince ? Date.now() - page.visibleSince : 0)
  if (ms >= 1000) send('/api/visit', { visit: visitId(), t: 'time', path: page.path, ms, scroll: page.scroll })
  page.ms = 0
  page.visibleSince = document.visibilityState === 'visible' ? Date.now() : 0
}

function viewed(first) {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  if (path === page.path) return
  flushTime()
  Object.assign(page, { path, ms: 0, scroll: 0, visibleSince: document.visibilityState === 'visible' ? Date.now() : 0 })
  // The private page itself is not part of anyone's visit.
  if (path === '/insights') { page.path = null; return }

  const data = { visit: visitId(), t: 'view', path }
  if (first) {
    let from = null
    try {
      const ref = document.referrer && new URL(document.referrer)
      if (ref && ref.origin !== window.location.origin) from = ref.hostname.replace(/^www\./, '')
    } catch { /* no usable referrer */ }
    const q = new URLSearchParams(window.location.search)
    let returning = false
    try { returning = localStorage.getItem(SEEN) === '1'; localStorage.setItem(SEEN, '1') } catch { /* fine */ }
    Object.assign(data, {
      from,
      utm: { source: q.get('utm_source') || q.get('ref'), medium: q.get('utm_medium'), campaign: q.get('utm_campaign') },
      returning,
      screen: window.innerWidth,
    })
  }
  // Not measured now: the new page hasn't been drawn yet, and an empty page
  // reads as "read to the end". Scrolling and leaving measure it.
  send('/api/visit', data)
}

// One set of listeners for the whole site, so every page is counted without
// each page having to remember to.
export function startTracking() {
  // Clicks out of the site.
  const onClick = (e) => {
    const anchor = e.target.closest?.('a[href]')
    const name = anchor && linkEvent(anchor)
    if (name) track(name)
  }
  document.addEventListener('click', onClick, true)
  // A middle click opens a new tab without a click event.
  document.addEventListener('auxclick', (e) => { if (e.button === 1) onClick(e) }, true)

  // Page changes: the site moves between pages with history.pushState.
  for (const method of ['pushState', 'replaceState']) {
    const original = history[method].bind(history)
    history[method] = (...args) => { const result = original(...args); viewed(false); return result }
  }
  window.addEventListener('popstate', () => viewed(false))

  // How far down each page is read.
  window.addEventListener('scroll', () => { page.scroll = Math.max(page.scroll, scrolledTo()) }, { passive: true })

  // Time counts only while the page is on screen.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushTime()
    else page.visibleSince = Date.now()
  })
  window.addEventListener('pagehide', flushTime)

  viewed(true)
}
