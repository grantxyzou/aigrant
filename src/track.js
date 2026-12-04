// Counts clicks that page views can't show: a link out of the site, the email
// link, the resume PDF (api/track.js, read on /insights). Sent with
// sendBeacon, so it goes even as the page is left, and never slows the click.
const RESUME_PDF = /\.pdf($|\?)/i

// A browser that has opened /insights is Grant's: its clicks aren't counted
// and its questions are marked as his. Kept in this browser only.
const ME = 'insights:me'
export function markAsGrant() {
  try { localStorage.setItem(ME, '1') } catch { /* private window: nothing kept */ }
}
export function isGrant() {
  try { return localStorage.getItem(ME) === '1' } catch { return false }
}

export function track(name) {
  if (isGrant()) return
  try {
    const sent = navigator.sendBeacon?.('/api/track', JSON.stringify({ name }))
    if (!sent) {
      fetch('/api/track', { method: 'POST', body: JSON.stringify({ name }), keepalive: true }).catch(() => {})
    }
  } catch { /* counting must never break a click */ }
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

// One listener for the whole site, so every link is counted without each
// page having to remember to.
export function trackLinkClicks() {
  const onClick = (e) => {
    const anchor = e.target.closest?.('a[href]')
    const name = anchor && linkEvent(anchor)
    if (name) track(name)
  }
  document.addEventListener('click', onClick, true)
  // A middle click opens a new tab without a click event.
  document.addEventListener('auxclick', (e) => { if (e.button === 1) onClick(e) }, true)
}
