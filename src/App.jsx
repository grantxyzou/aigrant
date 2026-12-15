import './App.css'
import { useState, useEffect, useLayoutEffect, useRef, lazy, Suspense } from 'react'
import { flushSync } from 'react-dom'
import { FaLinkedinIn, FaRegEnvelope } from 'react-icons/fa'
import ChatInterface from './ChatInterface'
import { CONTACT_EMAIL, CONTACT_HREF, STORIES_ENABLED } from './config'
import CaseStudy from './CaseStudy'
import StoryCanvas from './StoryCanvas'
import Resume from './Resume'
import About from './About'
import { PepperLayer, PepperSpot, PepperSlaps } from './pepper'
import { useNameSlap } from './pepperState'
import { resume, RESUME_PDF } from './resume.js'
import { caseStudies } from './caseStudies'
import { SocialChip, CopyEmail } from './links'
import { highlightLines } from './highlights'

// Grant's private page, loaded only when opened, so visitors never download it.
const Insights = lazy(() => import('./Insights'))

// Any published case study can become a story; the story API writes only from
// the published page, so a story never says more than the case study does.

// Estimate reading time (~200 wpm) from a case study's text content.
const readMinutes = (cs) => {
  if (!cs) return 1
  let words = 0
  const add = (t) => { if (typeof t === 'string') words += t.trim().split(/\s+/).filter(Boolean).length }
  add(cs.subtitle); highlightLines(cs).forEach(add)
  cs.sections?.forEach((b) => {
    b.body?.forEach(add)
    b.list?.forEach(add)
    b.callout?.body?.forEach(add)
    if (b.heading) add(b.heading)
  })
  return Math.max(1, Math.round(words / 200))
}


// The site's navigation, on every page (Grant, 2026-12-02: "keep this
// persistent"): Home (the resume, and the write-ups) or About. Until
// 2026-12-13 it was Home and Resume; then Home became the resume and the
// resume's old place became About (Grant: "Home becomes the resume"). The AI item went on
// 2026-12-06 ("Remove the AI just let the chat bar on the bottom do its
// thing"): the chat bar is always on screen, so it was a second way in.
// Pinned top right in the same spot on every page ("the top nav bar on the
// right should not move"). The page's own item is lit.
// On the resume, now Home, a download icon shows beside it (Grant,
// 2026-12-03: "after clicking on resume the download link show up beside it
// as part of the nav", option 1 of four mock-ups); it replaced the page's own
// Back and Download PDF row. It sits outside the pill, to its left, so Home
// and About never move when it appears (Grant, 2026-12-06: "it is a navigation
// so the position with or without download should be visually same
// location"). It comes first in the markup so the tab order matches what
// is seen.
// On a case study a third tab buds out of the pill the same way, to the left,
// named for the page and lit, its fill growing as the visitor reads down
// (Grant, 2026-12-14: Home lit there was "technically not correct"; option 3
// of three). Home and About stay put and neither is lit.
// Back rides with it (Grant, 2026-12-14, option 1 of three): the menu's left
// bookend, the same dark capsule and type, level with it at the far left. It
// returns to the page the visitor came from, like the browser's Back, or to
// Home when they arrived on the case study directly.
// The page the nav last showed. Each page mounts its own nav, so the new one
// starts from here and then moves: the highlight slides over and the
// download buds out instead of just appearing.
let lastWay = null

// The lens (Grant, 2026-12-14: "add the Chrome lens refraction"): the glass
// bends what is behind it toward its edges, the way a curved pane does, while
// its middle stays true. Two maps drive it, one across and one down: mid grey
// in the middle moves nothing, and the ends pull the picture in from the rim.
// Only Chromium can put an SVG filter behind an element, so only there does
// the page turn it on; Safari and Firefox keep the plain frosted glass.
const lensMap = (axis, channel) => {
  const stops = [[0, 255], [0.08, 200], [0.25, 128], [0.75, 128], [0.92, 56], [1, 0]]
    .map(([o, v]) => `<stop offset='${o}' stop-color='${channel(v)}'/>`).join('')
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='100' height='100' preserveAspectRatio='none'><linearGradient id='g' ${axis}>${stops}</linearGradient><rect width='100' height='100' fill='url(#g)'/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
const LENS_ACROSS = lensMap("x2='1' y2='0'", (v) => `rgb(${v},0,0)`)
const LENS_DOWN = lensMap("x2='0' y2='1'", (v) => `rgb(0,${v},0)`)
if (typeof document !== 'undefined' && navigator.userAgentData?.brands?.some((b) => b.brand === 'Chromium')) {
  document.documentElement.dataset.lens = 'on'
}

// Light and dark (Grant, 2026-12-14): a sun/moon button just right of
// About, its own glass circle like Back. public/theme.js picks the theme
// before the page paints (the visitor's choice, else their system setting);
// this button flips it and remembers the choice. Choosing what the system
// already asks for forgets the choice, so the page follows the system again.
// The swap crossfades where the browser can and the visitor allows motion.
const currentTheme = () => (typeof document !== 'undefined' && document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')
const ThemeToggle = () => {
  const [theme, setTheme] = useState(currentTheme)
  useEffect(() => {
    // The system can change it too (theme.js follows it until the visitor chooses).
    const watch = new MutationObserver(() => setTheme(currentTheme()))
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => watch.disconnect()
  }, [])
  const next = theme === 'light' ? 'dark' : 'light'
  const flip = () => {
    const apply = () => {
      document.documentElement.dataset.theme = next
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta) meta.content = next === 'light' ? '#f6f4ef' : '#100f0f'
    }
    try {
      const system = window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
      if (next === system) localStorage.removeItem('theme')
      else localStorage.setItem('theme', next)
    } catch { /* private window: the choice lasts this visit only */ }
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!still && document.startViewTransition) {
      document.documentElement.dataset.themeSwap = ''
      document.startViewTransition(() => flushSync(apply)).finished.finally(() => { delete document.documentElement.dataset.themeSwap })
    } else apply()
  }
  return (
    <button
      type="button"
      className="ways-option ways-theme"
      onClick={flip}
      aria-label={next === 'light' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={next === 'light' ? 'Light mode' : 'Dark mode'}
    >
      {/* The sun in dark mode, the moon in light: the button shows where it goes. */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="ways-theme-sun">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="ways-theme-moon">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
      </svg>
    </button>
  )
}

const WaysIn = ({ onNavigate, active, download = false, here = null, onBack = null }) => {
  const way = `${here ? 'case ways-with-here' : active}${download ? ' ways-with-pdf' : ''}`
  const nav = useRef(null)
  const hereLink = useRef(null)
  const [shown, setShown] = useState(lastWay ?? way)
  useEffect(() => {
    lastWay = way
    if (shown === way) return undefined
    let inner
    const outer = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setShown(way)) })
    return () => { cancelAnimationFrame(outer); cancelAnimationFrame(inner) }
  }, [way, shown])

  // The third tab's circle on the goo layer is drawn to the tab's own width.
  const hereLabel = here?.label
  useLayoutEffect(() => {
    if (hereLabel && hereLink.current && nav.current) {
      nav.current.style.setProperty('--here-w', `${hereLink.current.offsetWidth}px`)
    }
  }, [hereLabel])

  // How far down the case study the visitor is, measured as the cards at its
  // end measure it: the top of the page to the end section reaching the
  // bottom of the screen.
  const hereHref = here?.href
  useEffect(() => {
    if (!hereHref) return undefined
    let frame = 0
    const measure = () => {
      frame = 0
      const end = document.querySelector('.cs-end')
      const link = hereLink.current
      if (!end || !link) return
      const endTop = end.getBoundingClientRect().top + window.scrollY
      const part = Math.min(1, Math.max(0, window.scrollY / Math.max(1, endTop - window.innerHeight)))
      link.style.setProperty('--read', part.toFixed(3))
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [hereHref])

  return (
    <nav ref={nav} className={`ways-toggle ways-at-${shown}`} aria-label="Main navigation">
      {/* Goo (Grant, 2026-12-06: "grow out like dynamic island"): the pill and
          the download's circle are drawn on one layer that is blurred and
          sharpened again, so where they touch they melt into one shape. The
          lit highlights get the same treatment on their own layer. The real
          buttons sit on top. */}
      <svg className="ways-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id="ways-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
            {/* Cut a touch inside the shapes' edges (-12, not -9), so the tint
                never spills past the glass into a light ring. */}
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -12" result="g" />
            {/* The melted shape is only the glass's tint: it comes out at
                part strength, and the glass layer above blurs what is behind. */}
            <feColorMatrix in="g" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.45 0" />
          </filter>
          <filter id="ways-lens" primitiveUnits="objectBoundingBox" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feImage href={LENS_ACROSS} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="across" />
            <feImage href={LENS_DOWN} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="down" />
            <feComposite in="across" in2="down" operator="arithmetic" k2="1" k3="1" result="map" />
            {/* Chrome renders a lens chained with CSS blur as grey mush, so
                the glass's light blur, richer colour and darkening live in
                here with it. Sizes here are fractions of each shape. */}
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.004 0.02" result="soft" />
            <feDisplacementMap in="soft" in2="map" scale="0.15" xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feColorMatrix in="bent" type="saturate" values="1.85" result="rich" />
            <feComponentTransfer in="rich">
              <feFuncR type="linear" slope="0.74" />
              <feFuncG type="linear" slope="0.74" />
              <feFuncB type="linear" slope="0.74" />
            </feComponentTransfer>
          </filter>
          {/* The same lens for light mode: the glass brightens what it bends
              instead of darkening it. */}
          <filter id="ways-lens-light" primitiveUnits="objectBoundingBox" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feImage href={LENS_ACROSS} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="across" />
            <feImage href={LENS_DOWN} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="down" />
            <feComposite in="across" in2="down" operator="arithmetic" k2="1" k3="1" result="map" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.004 0.02" result="soft" />
            <feDisplacementMap in="soft" in2="map" scale="0.15" xChannelSelector="R" yChannelSelector="G" result="bent" />
            <feColorMatrix in="bent" type="saturate" values="1.6" result="rich" />
            <feComponentTransfer in="rich">
              <feFuncR type="linear" slope="0.9" intercept="0.12" />
              <feFuncG type="linear" slope="0.9" intercept="0.12" />
              <feFuncB type="linear" slope="0.9" intercept="0.12" />
            </feComponentTransfer>
          </filter>
          <filter id="ways-hl-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
            <feComposite in="SourceGraphic" in2="g" operator="atop" />
          </filter>
        </defs>
      </svg>
      {here && onBack && (
        <a
          href="/"
          className="ways-back"
          onClick={(e) => { e.preventDefault(); onBack() }}
        >
          <span className="ways-option">Back</span>
        </a>
      )}
      <span className="ways-goo" aria-hidden="true">
        <span className="ways-goo-pill">
          <span className="ways-goo-slot"><span className="ways-goo-bud" /></span>
          <span className="ways-goo-here-slot"><span className="ways-goo-here" /></span>
        </span>
      </span>
      {/* Liquid glass (Grant, 2026-12-14: "when content is below the UI on
          top it should behave like Apple's liquid glass"): the same shapes
          again, unblurred and unfilled, each bending what is behind it (a
          backdrop blur, more colour) and catching light on its rim. They sit
          over the melted tint, which is a flat colour, so blurring it changes
          nothing. Not nested in one another: a backdrop blur inside another
          sees nothing behind it. */}
      <span className="ways-glass" aria-hidden="true">
        <span className="ways-goo-pill">
          <span className="ways-glass-fill" />
          <span className="ways-goo-slot"><span className="ways-goo-bud" /></span>
          <span className="ways-goo-here-slot"><span className="ways-goo-here" /></span>
        </span>
      </span>
      <span className="ways-hl" aria-hidden="true">
        <span className="ways-hl-blob ways-hl-trail" />
        <span className="ways-hl-blob ways-hl-page" />
      </span>
      {download && (
        <a
          className="ways-option ways-download"
          href={RESUME_PDF}
          download="Grant-Zou-Resume.pdf"
          aria-label="Download resume (PDF)"
          title="Download PDF"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 4v12M6 11l6 6 6-6M5 20h14" /></svg>
        </a>
      )}
      {here && (
        <a
          ref={hereLink}
          href={here.href}
          className="ways-option ways-here active"
          aria-current="page"
          onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }) }}
        >
          <span className="ways-here-fill" aria-hidden="true" />
          <span className="ways-here-label">{here.label}</span>
        </a>
      )}
      <a
        href="/"
        className={`ways-option${active === 'home' && !here ? ' active' : ''}`}
        aria-current={active === 'home' && !here ? 'page' : undefined}
        onClick={(e) => {
          e.preventDefault()
          if (window.location.pathname === '/') window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
          else onNavigate('/')
        }}
      >Home</a>
      <a
        href="/about"
        className={`ways-option${active === 'about' ? ' active' : ''}`}
        aria-current={active === 'about' ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); onNavigate('/about') }}
      >About</a>
      <ThemeToggle />
    </nav>
  )
}

// Which page a path is. Anything unknown is "notfound", so a mistyped address
// says so instead of silently showing the homepage.
const matchRoute = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/' || path === '/index.html') return { kind: 'home' }
  if (path === '/about') return { kind: 'about' }
  // The resume's old address: Home is the resume now (vercel.json also
  // redirects it on the live site).
  if (path === '/resume') return { kind: 'home' }
  if (path === '/insights') return { kind: 'insights' }
  const [, section, slug, ...rest] = path.split('/')
  if (!rest.length && caseStudies[slug]) {
    if (section === 'work') return { kind: 'case', slug }
    // Stories off (config.js): an old story link opens the case study itself.
    // On the live site vercel.json also moves the address to /work/<slug>.
    if (section === 'story') return STORIES_ENABLED ? { kind: 'story', slug } : { kind: 'case', slug }
  }
  return { kind: 'notfound' }
}

// Case studies in the order Home (the resume) links them; "next" walks this list.
const CASE_ORDER = [...resume.experience, ...resume.projects]
  .flatMap((entry) => entry.paragraphs.flat())
  .filter((piece) => typeof piece !== 'string')
  .map((piece) => new URL(piece.href).pathname.replace('/work/', ''))
  .filter((slug, n, all) => caseStudies[slug] && all.indexOf(slug) === n)

const SITE_TITLE = 'Grant Zou · Product designer'

// Visitors who ask their device for less motion get text at once, not typed,
// and a jump to the top rather than a glide.
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const pathKey = (pathname) => pathname.replace(/\/+$/, '') || '/'

// Where the reader was on each page, so Back returns them to the same spot.
// Kept for the tab's lifetime, so a reload lands where they were too.
const loadScrollMemory = () => {
  try { return JSON.parse(sessionStorage.getItem('scroll-memory') || '{}') } catch { return {} }
}
const saveScrollMemory = (memory) => {
  try { sessionStorage.setItem('scroll-memory', JSON.stringify(memory)) } catch { /* private mode */ }
}

// "How to reach me", on Home's left: the email, with a button at the row's end
// that copies it, then LinkedIn, with an arrow at its end that says it leaves
// the site (Grant's canvas, 2026-12-13: "This looks out of place. How do we
// anchor it?"). Instagram and GitHub are on About, under "Elsewhere".
const SocialLinks = () => (
  <nav className="social-list" aria-labelledby="reach-me">
    <p id="reach-me" className="social-title">How to reach me</p>
    <div className="social-row">
      <SocialChip label={CONTACT_EMAIL} href={CONTACT_HREF} name="Email" Icon={FaRegEnvelope} />
      <CopyEmail />
    </div>
    <SocialChip label="grantxyzou" href="https://www.linkedin.com/in/grantxyzou" name="LinkedIn" Icon={FaLinkedinIn} />
  </nav>
)

// Grant's name, top left on Home and About. It reads "a product designer";
// a semibold "ai" fades in over the "a" as the page scrolls (App's effect).
// The name at the top of Home and About. It scrolls away with the page, as a
// case study's top does: only the controls float (Grant, 2026-12-14, "the
// blur on the top bar is inconsistent with the rest of the page now").
// Five quick clicks on the name slap Pepper stickers where you click (pepper.jsx).
const SiteHeader = () => {
  const slap = useNameSlap()
  return (
  <header className="header-sticky">
    <div className="header-container">
      <div className="header-inner">
        <div className="header-left">
          <div>
            <span className="header-name" onClick={slap.onClick}>Grant Zou</span>
          </div>
          <div className="header-title">
            <div className="header-ai">
              <span className="header-a" aria-hidden="true">a</span>
              <span className="header-ai-full">ai</span>
            </div>
            <div className="header-designer">product designer</div>
          </div>
        </div>
      </div>
    </div>
    <PepperSlaps slaps={slap.slaps} peel={slap.peel} />
  </header>
  )
}

export default function App(){

  // Lightweight path-based routing for /work/<slug> case studies (no router dep).
  // The resume's old address shows Home under Home's own address.
  if (pathKey(window.location.pathname) === '/resume') window.history.replaceState(null, '', '/' + window.location.hash)
  const [path, setPath] = useState(window.location.pathname)
  // True until the reader first moves between pages: only the first page they
  // land on plays the arrival animation.
  const [arriving, setArriving] = useState(true)
  const pathRef = useRef(pathKey(window.location.pathname))
  const scrollMemory = useRef(null)
  if (scrollMemory.current === null) scrollMemory.current = loadScrollMemory()

  const rememberScroll = () => {
    scrollMemory.current[pathRef.current] = window.scrollY
    saveScrollMemory(scrollMemory.current)
  }

  // Swap the page. The browser's View Transitions API animates between the old
  // and new page (see "Page transitions" in App.css); where it is missing, the
  // page simply changes. `direction` picks which way the motion reads:
  // "forward" goes deeper, "back" returns, and returns to where you were.
  const showPage = (pathname, { direction, hash = '', instant = false }) => {
    const key = pathKey(pathname)
    const apply = () => {
      flushSync(() => { setPath(pathname); setArriving(false) })
      pathRef.current = key
      const target = hash && document.getElementById(hash)
      if (target) target.scrollIntoView({ block: 'start' })
      else window.scrollTo(0, direction === 'back' ? (scrollMemory.current[key] || 0) : 0)
    }
    if (instant || !document.startViewTransition) { apply(); return }
    const root = document.documentElement
    root.dataset.nav = direction
    document.startViewTransition(apply).finished.finally(() => { delete root.dataset.nav })
  }

  useEffect(() => {
    // We restore scroll ourselves, after the page has changed (the browser
    // would do it before, against the old page).
    window.history.scrollRestoration = 'manual'
    const navType = performance.getEntriesByType?.('navigation')[0]?.type
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' })
    else if (navType === 'reload' || navType === 'back_forward') window.scrollTo(0, scrollMemory.current[pathRef.current] || 0)

    const onPop = () => {
      rememberScroll()
      showPage(window.location.pathname, { direction: 'back', hash: window.location.hash.slice(1) })
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('pagehide', rememberScroll)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('pagehide', rememberScroll)
    }
  }, [])

  // `to` may carry a #section (a chat citation does). `instant` skips the page
  // animation: the chat passes it, because its sheet is already sliding away
  // and reveals the new page by itself.
  const navigate = (to, { instant = false } = {}) => {
    const url = new URL(to, window.location.origin)
    const hash = url.hash.slice(1)
    if (pathKey(url.pathname) === pathRef.current) {
      // Same page: just travel to the section.
      window.history.pushState(window.history.state, '', to)
      const target = hash && document.getElementById(hash)
      if (target) target.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      return
    }
    rememberScroll()
    // `from` marks an entry the site itself made, so the menu's Back knows
    // the browser's Back stays on this site.
    window.history.pushState({ from: pathRef.current }, '', to)
    // Going home from a deeper page reads as going back.
    const direction = pathKey(url.pathname) === '/' ? 'back' : 'forward'
    showPage(url.pathname, { direction, hash, instant })
  }

  // Each page names itself in the browser tab, history and bookmarks.
  const route = matchRoute(path)
  useEffect(() => {
    const cs = route.slug && caseStudies[route.slug]
    document.title = route.kind === 'case' ? `${cs.navLabel || cs.title} · Grant Zou`
      : route.kind === 'story' ? `${cs.navLabel || cs.title}, a story · Grant Zou`
      : route.kind === 'about' ? 'About · Grant Zou'
      // /insights names itself only once it knows the visitor is Grant
      // (Insights.jsx); to anyone else it is a page that doesn't exist.
      : route.kind === 'notfound' || route.kind === 'insights' ? 'Page not found · Grant Zou'
      : SITE_TITLE
    // A missing page should not be indexed as if it were the homepage, nor
    // the private one at all.
    let robots = document.querySelector('meta[name="robots"]')
    if (route.kind === 'notfound' || route.kind === 'insights') {
      if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots) }
      robots.content = 'noindex'
    } else if (robots) robots.remove()
  }, [route.kind, route.slug])



  useEffect(() => {
    // The header reads "a product designer" at the top of the page. A
    // semibold "ai" fades in over the plain "a" with the scroll and is fully
    // there by the project (BPM), where the AI work is; on About, by the end. The slot is always
    // the width of the semibold "ai", so the line never changes width; only
    // opacity moves (--ai, read by .header-a and .header-ai-full).
    const revealAi = () => {
      const slot = document.querySelector('.header-ai')
      if (!slot) return
      const projectsSection = document.querySelector('#project')
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const atProjects = projectsSection
        ? projectsSection.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.55
        : maxScroll
      const end = Math.max(1, Math.min(atProjects, maxScroll))
      const progress = Math.min(1, Math.max(0, window.scrollY / end))
      // Eased in, so the top of the page stays a plain "a" for a while.
      slot.style.setProperty('--ai', Math.pow(progress, 1.5).toFixed(3))
    }

    const handleScroll = () => {
      revealAi()
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', revealAi)
    revealAi()

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', revealAi)
    }
  }, [])

  // A new page starts at its top, so the "ai" starts over with it.
  useEffect(() => {
    document.querySelector('.header-ai')?.style.setProperty('--ai', '0')
    window.dispatchEvent(new Event('scroll'))
  }, [route.kind])

  // Story canvas route — AI composes a live, grounded deep-dive in a split view.
  const storySlug = route.kind === 'story' ? route.slug : null
  if (storySlug) {
    const q = new URLSearchParams(window.location.search).get('q')
    return (
      <StoryCanvas
        slug={storySlug}
        question={q}
        onBack={() => navigate('/')}
        onNavigate={navigate}
      />
    )
  }

  // Case study route — render the case study instead of the home layout.
  const caseSlug = route.kind === 'case' ? route.slug : null
  if (caseSlug) {
    // Every other case study, starting with the one after this, each shown
    // as the skill it demonstrates.
    const at = CASE_ORDER.indexOf(caseSlug)
    const others = [...CASE_ORDER.slice(at + 1), ...CASE_ORDER.slice(0, Math.max(at, 0))]
      .filter((slug) => slug !== caseSlug && caseStudies[slug])
      .map((slug) => {
        const cs = caseStudies[slug]
        return {
          slug,
          href: `/work/${slug}`,
          project: cs.navLabel || cs.title,
          skill: cs.skill?.label || cs.navLabel || cs.title,
          line: cs.skill?.line || cs.subtitle,
          minutes: readMinutes(cs),
        }
      })
    return (
      <>
        <div className={`bg-aurora mood-${caseStudies[caseSlug].mood || 'dawn'}`} aria-hidden="true" />
        <WaysIn
          onNavigate={navigate}
          active="home"
          here={{
            label: caseStudies[caseSlug].tabLabel || caseStudies[caseSlug].navLabel || caseStudies[caseSlug].title,
            href: `/work/${caseSlug}`,
          }}
          onBack={() => {
            // Back to where they came from on this site; if they landed here
            // from outside, Home.
            if (window.history.state?.from) window.history.back()
            else navigate('/')
          }}
        />
        <CaseStudy
          data={caseStudies[caseSlug]}
          arriving={arriving}
          manageScroll={false}
          onBack={() => navigate('/')}
          onNavigate={navigate}
          others={others}
          recordRead
          topBack={false}
        />
        {/* The same chat as the homepage. The shared key keeps one chat (and
            its conversation) alive as the reader moves between pages. */}
        <ChatInterface key="ask" onNavigate={navigate} />
        <PepperLayer key="pepper" />
      </>
    )
  }

  if (route.kind === 'about') {
    return (
      <>
        <div className="bg-aurora mood-dawn" aria-hidden="true" />
        <SiteHeader />
        <WaysIn onNavigate={navigate} active="about" />
        <About onNavigate={navigate} arriving={arriving} />
        <ChatInterface key="ask" onNavigate={navigate} />
        <PepperLayer key="pepper" />
      </>
    )
  }

  // The missing page's content, under the aurora both routes below draw.
  const notFoundContent = () => (
    <>
      <main className="notfound">
        <PepperSpot id="loaf" stay className="pepper-404" />
        <p className="notfound-code">404</p>
        <h1 className="notfound-title">This page doesn’t exist.</h1>
        <p className="notfound-pepper">Pepper is sitting on this page.</p>
        <p className="notfound-body">The address may be mistyped, or the page may have moved. Here is what is here:</p>
        <nav className="notfound-links" aria-label="Pages on this site">
          <a href="/" onClick={(e) => { e.preventDefault(); navigate('/') }}>Home</a>
          {CASE_ORDER.map((slug) => (
            <a key={slug} href={`/work/${slug}`} onClick={(e) => { e.preventDefault(); navigate(`/work/${slug}`) }}>
              {caseStudies[slug].navLabel || caseStudies[slug].title}
            </a>
          ))}
          <a href={CONTACT_HREF}>Email Grant</a>
        </nav>
      </main>
      <ChatInterface key="ask" onNavigate={navigate} />
      <PepperLayer key="pepper" />
    </>
  )

  // To anyone but Grant, /insights is this same missing page (Insights.jsx).
  if (route.kind === 'insights') {
    return (
      <>
        <div className="bg-aurora mood-dawn" aria-hidden="true" />
        <Suspense fallback={null}><Insights notFound={notFoundContent} /></Suspense>
      </>
    )
  }

  if (route.kind === 'notfound') {
    return (
      <>
        <div className="bg-aurora mood-dawn" aria-hidden="true" />
        {notFoundContent()}
      </>
    )
  }

  // Home is the resume (Grant, 2026-12-13): the header and "How to reach me"
  // on the left, the resume beside them, the PDF's download beside the menu.
  return (
    <>
      <div className="bg-aurora mood-dawn" aria-hidden="true" />
      <SiteHeader />
      <WaysIn onNavigate={navigate} active="home" download />
      <Resume onNavigate={navigate} arriving={arriving} />
      {/* The card floats at the bottom of the left column on wide screens,
          over the chat bar; on a phone it closes the page. */}
      <aside className={`sidebar home-reach${arriving ? ' arrive' : ''}`}>
        <PepperSpot id="stare" pose="peek" className="pepper-on-reach" />
        <div className="sidebar-card rise" style={{ '--i': 1 }}>
          <SocialLinks />
        </div>
      </aside>

      {/* Ask — always available. It docks under the reach card whenever
          there is a left column (see ChatInterface). */}
      <ChatInterface key="ask" onNavigate={navigate} />
      <PepperLayer key="pepper" />
    </>
  )
}
