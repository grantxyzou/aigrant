import './App.css'
import { useState, useEffect, useRef, lazy, Suspense } from 'react'
import { flushSync } from 'react-dom'
import { FaInstagram, FaGithub, FaLinkedinIn, FaRegEnvelope, FaRegCopy, FaCheck } from 'react-icons/fa'
import ChatInterface from './ChatInterface'
import { CONTACT_EMAIL, CONTACT_HREF, STORIES_ENABLED } from './config'
import CaseStudy from './CaseStudy'
import StoryCanvas from './StoryCanvas'
import GitHubActivity from './GitHubActivity'
import VaultFlower from './VaultFlower'
import Resume from './Resume'
import { RESUME_PDF } from './resume.js'
import { caseStudies } from './caseStudies'
import { projects } from './projects'
import { intro, bio, experience } from './profile'
import { askGuide, openGuide } from './askGuide'

// Grant's private page, loaded only when opened, so visitors never download it.
const Insights = lazy(() => import('./Insights'))

// The bio's badminton link opens the BPM case study, the same page the BPM
// project links to. The app itself is invite-only, so a visitor who followed a
// link to it would only reach a sign-in screen.

// Any published case study can become a story; the story API writes only from
// the published page, so a story never says more than the case study does.

// Estimate reading time (~200 wpm) from a case study's text content.
const readMinutes = (cs) => {
  if (!cs) return 1
  let words = 0
  const add = (t) => { if (typeof t === 'string') words += t.trim().split(/\s+/).filter(Boolean).length }
  add(cs.subtitle); add(cs.summary)
  cs.sections?.forEach((b) => {
    b.body?.forEach(add)
    b.list?.forEach(add)
    b.callout?.body?.forEach(add)
    if (b.heading) add(b.heading)
  })
  return Math.max(1, Math.round(words / 200))
}


const TooltipLink = ({ href, tooltip, external, linkClass, onClick, children }) => (
  <span className="tooltip-link-wrapper">
    {href ? (
      <a
        href={href}
        className={`dotted-link${linkClass ? ` ${linkClass}` : ''}`}
        onClick={onClick}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        {children}
      </a>
    ) : (
      <span className={`dotted-link${linkClass ? ` ${linkClass}` : ''}`}>{children}</span>
    )}
    <span className="tooltip-glass" aria-hidden="true">{tooltip}</span>
  </span>
)

// The site's navigation, on every page (Grant, 2026-12-02: "keep this
// persistent"; 2026-12-03: "Home, AI, Resume"): Home (and the write-ups), the
// AI guide (the chat opens on its starter questions), or the resume.
// Pinned top right in the same spot on every page ("the top nav bar on the
// right should not move"). The page's own item is lit; AI lights up as
// well while the chat is open (html[data-chat], set by ChatInterface).
// On the resume, a download icon shows beside it (Grant, 2026-12-03: "after
// clicking on resume the download link show up beside it as part of the
// nav", option 1 of four mock-ups); it replaced the page's own Back and
// Download PDF row. It sits outside the pill, to its left, so Home, AI and
// Resume never move when it appears (Grant, 2026-12-06: "it is a navigation
// so the position with or without download should be visually same
// location"). It comes first in the markup so the tab order matches what
// is seen.
// The page the nav last showed. Each page mounts its own nav, so the new one
// starts from here and then moves: the highlight slides over and the
// download buds out instead of just appearing.
let lastWay = null

const WaysIn = ({ onNavigate, active }) => {
  const [shown, setShown] = useState(lastWay ?? active)
  useEffect(() => {
    lastWay = active
    if (shown === active) return undefined
    let inner
    const outer = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setShown(active)) })
    return () => { cancelAnimationFrame(outer); cancelAnimationFrame(inner) }
  }, [active, shown])

  return (
    <nav className={`ways-toggle ways-at-${shown}`} aria-label="Main navigation">
      {/* Goo (Grant, 2026-12-06: "grow out like dynamic island"): the pill and
          the download's circle are drawn on one layer that is blurred and
          sharpened again, so where they touch they melt into one shape. The
          lit highlights get the same treatment on their own layer. The real
          buttons sit on top. */}
      <svg className="ways-defs" aria-hidden="true" focusable="false">
        <defs>
          <filter id="ways-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
            <feComposite in="SourceGraphic" in2="g" operator="atop" />
          </filter>
          <filter id="ways-hl-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g" />
            <feComposite in="SourceGraphic" in2="g" operator="atop" />
          </filter>
        </defs>
      </svg>
      <span className="ways-goo" aria-hidden="true">
        <span className="ways-goo-pill"><span className="ways-goo-slot"><span className="ways-goo-bud" /></span></span>
      </span>
      <span className="ways-hl" aria-hidden="true">
        <span className="ways-hl-blob ways-hl-trail" />
        <span className="ways-hl-blob ways-hl-page" />
        <span className="ways-hl-blob ways-hl-ai" />
      </span>
      {active === 'resume' && (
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
      <a
        href="/"
        className={`ways-option${active === 'home' ? ' active' : ''}`}
        aria-current={active === 'home' ? 'page' : undefined}
        onClick={(e) => {
          e.preventDefault()
          if (window.location.pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' })
          else onNavigate('/')
        }}
      >Home</a>
      <button type="button" className="ways-option ways-ask" aria-label="Ask AI" onClick={openGuide}>AI</button>
      <a
        href="/resume"
        className={`ways-option${active === 'resume' ? ' active' : ''}`}
        aria-current={active === 'resume' ? 'page' : undefined}
        onClick={(e) => { e.preventDefault(); onNavigate('/resume') }}
      >Resume</a>
    </nav>
  )
}

// Which page a path is. Anything unknown is "notfound", so a mistyped address
// says so instead of silently showing the homepage.
const matchRoute = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/' || path === '/index.html') return { kind: 'home' }
  if (path === '/resume') return { kind: 'resume' }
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

// Case studies in the order the homepage lists them; "next" walks this list.
const CASE_ORDER = [
  ...experience.flatMap((e) => e.viewWork.map((href) => href.replace('/work/', ''))),
  ...projects.map((p) => p.caseStudy),
].filter((slug) => slug && caseStudies[slug])

const SITE_TITLE = 'Grant Zou · Product designer'

// Visitors who ask their device for less motion get text at once, not typed.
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

// The bio card's links, under "How to reach me": email, with a button that
// copies the address (many people, on work laptops especially, have no mail
// app set up, so a mailto link opens nothing useful), then LinkedIn. Grant,
// 2026-12-06: "email add a copy icon. Move ig, git, to footer, drop resume"
// (the resume is in the nav). Instagram and GitHub, with its year of
// contributions, are in the footer (FooterLinks).
const REACH = [
  { label: 'grantxyzou', href: 'https://www.linkedin.com/in/grantxyzou', name: 'LinkedIn', Icon: FaLinkedinIn },
]
const ELSEWHERE = [
  { label: 'granitez', href: 'https://instagram.com/granitez', name: 'Instagram', Icon: FaInstagram },
  { label: 'grantxyzou', href: 'https://github.com/grantxyzou', name: 'GitHub', Icon: FaGithub },
]

const SocialChip = ({ label, href, name, Icon }) => (
  <a
    href={href}
    className="social-chip"
    aria-label={`${name}: ${label}`}
    {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
  >
    <Icon className="social-chip-icon" aria-hidden="true" />
    <span className="social-chip-label">{label}</span>
  </a>
)

// Puts the address on the clipboard. The older execCommand route covers
// browsers (and non-https previews) without the async clipboard.
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    area.remove()
    return ok
  }
}

const CopyEmail = () => {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    if (!(await copyText(CONTACT_EMAIL))) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button
      type="button"
      className={`copy-email${copied ? ' copied' : ''}`}
      onClick={copy}
      aria-label={copied ? 'Email address copied' : 'Copy email address'}
      title={copied ? 'Copied' : 'Copy email'}
    >
      {copied ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
      <span className="copy-email-note" aria-live="polite">{copied ? 'Copied' : ''}</span>
    </button>
  )
}

const SocialLinks = () => (
  <nav className="social-list" aria-labelledby="reach-me">
    <p id="reach-me" className="social-title">How to reach me</p>
    <div className="social-row">
      <SocialChip label={CONTACT_EMAIL} href={CONTACT_HREF} name="Email" Icon={FaRegEnvelope} />
      <CopyEmail />
    </div>
    {REACH.map((link) => <SocialChip key={link.name} {...link} />)}
  </nav>
)

// The footer's links: Instagram and GitHub, with GitHub's year of
// contributions under them.
const FooterLinks = () => (
  <nav className="footer-links" aria-label="Elsewhere">
    <div className="footer-links-row">
      {ELSEWHERE.map((link) => <SocialChip key={link.name} {...link} />)}
    </div>
    <GitHubActivity />
  </nav>
)

// A piece of written copy: plain text, or { text, href } linking to a page on
// this site (handled in place, like every other link here).
const Pieces = ({ pieces, onNavigate, renderLink }) => pieces.map((piece, k) => (
  typeof piece === 'string' ? piece : (renderLink ? renderLink(piece, k) : (
    <a key={k} href={piece.href} onClick={(e) => { e.preventDefault(); onNavigate(piece.href) }}>{piece.text}</a>
  ))
))

export default function App(){
  const [typewriterText, setTypewriterText] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [hasAnimated, setHasAnimated] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const footerRef = useRef(null)

  // Lightweight path-based routing for /work/<slug> case studies (no router dep).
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
      window.history.pushState(null, '', to)
      const target = hash && document.getElementById(hash)
      if (target) target.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
      return
    }
    rememberScroll()
    window.history.pushState(null, '', to)
    // Going home from a deeper page reads as going back.
    const direction = pathKey(url.pathname) === '/' ? 'back' : 'forward'
    showPage(url.pathname, { direction, hash, instant })
  }

  const fullText = "Vibe-coded to document my design process and experiments, share how I think about complex systems, and learn."

  // Each page names itself in the browser tab, history and bookmarks.
  const route = matchRoute(path)
  useEffect(() => {
    const cs = route.slug && caseStudies[route.slug]
    document.title = route.kind === 'case' ? `${cs.navLabel || cs.title} · Grant Zou`
      : route.kind === 'story' ? `${cs.navLabel || cs.title}, a story · Grant Zou`
      : route.kind === 'resume' ? 'Resume · Grant Zou'
      : route.kind === 'notfound' ? 'Page not found · Grant Zou'
      : route.kind === 'insights' ? 'Insights · Grant Zou'
      : SITE_TITLE
    // A missing page should not be indexed as if it were the homepage, nor
    // the private one at all.
    let robots = document.querySelector('meta[name="robots"]')
    if (route.kind === 'notfound' || route.kind === 'insights') {
      if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots) }
      robots.content = 'noindex'
    } else if (robots) robots.remove()
  }, [route.kind, route.slug])



  const startTypewriter = () => {
    if (hasAnimated) return

    setHasAnimated(true)
    if (prefersReducedMotion()) { setTypewriterText(fullText); return }
    setIsTyping(true)
    let index = 0
    setTypewriterText('')

    const typeInterval = setInterval(() => {
      if (index < fullText.length) {
        setTypewriterText(fullText.slice(0, index + 1))
        index++
      } else {
        clearInterval(typeInterval)
        setIsTyping(false)
      }
    }, 50)
  }

  useEffect(() => {
    // The header reads "a product designer" at the top of the page. A
    // semibold "ai" fades in over the plain "a" with the scroll and is fully
    // there by the projects (BPM), where the AI work is. The slot is always
    // the width of the semibold "ai", so the line never changes width; only
    // opacity moves (--ai, read by .header-a and .header-ai-full).
    const revealAi = () => {
      const slot = document.querySelector('.header-ai')
      if (!slot) return
      const projectsSection = document.querySelector('.projects-section')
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
      setIsScrolled(window.scrollY > 50)
      revealAi()
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', revealAi)
    revealAi()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startTypewriter()
          }
        })
      },
      { threshold: 0.1 }
    )

    if (footerRef.current) {
      observer.observe(footerRef.current)
    }

    const fallbackTimer = setTimeout(() => {
      if (!hasAnimated) {
        startTypewriter()
      }
    }, 2000)

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', revealAi)
      observer.disconnect()
      clearTimeout(fallbackTimer)
    }
  }, [])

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
    const nextSlug = CASE_ORDER[(CASE_ORDER.indexOf(caseSlug) + 1) % CASE_ORDER.length]
    const nextCs = nextSlug !== caseSlug ? caseStudies[nextSlug] : null
    return (
      <>
        <div className={`bg-aurora mood-${caseStudies[caseSlug].mood || 'dawn'}`} aria-hidden="true" />
        <WaysIn onNavigate={navigate} active="home" />
        <CaseStudy
          data={caseStudies[caseSlug]}
          arriving={arriving}
          manageScroll={false}
          onBack={() => navigate('/')}
          onNavigate={navigate}
          next={nextCs && {
            href: `/work/${nextSlug}`,
            title: nextCs.navLabel || nextCs.title,
            subtitle: nextCs.subtitle,
            minutes: readMinutes(nextCs),
          }}
          contactHref={CONTACT_HREF}
        />
        {/* The same chat as the homepage. The shared key keeps one chat (and
            its conversation) alive as the reader moves between pages. */}
        <ChatInterface key="ask" onNavigate={navigate} />
      </>
    )
  }

  if (route.kind === 'resume') {
    return (
      <>
        <div className="bg-aurora mood-dawn" aria-hidden="true" />
        <WaysIn onNavigate={navigate} active="resume" />
        <Resume onNavigate={navigate} arriving={arriving} />
        <ChatInterface key="ask" onNavigate={navigate} />
      </>
    )
  }

  if (route.kind === 'insights') {
    return (
      <>
        <div className="bg-aurora mood-dawn" aria-hidden="true" />
        <Suspense fallback={null}><Insights /></Suspense>
      </>
    )
  }

  if (route.kind === 'notfound') {
    return (
      <>
        <div className="bg-aurora mood-dawn" aria-hidden="true" />
        <div className="notfound">
          <p className="notfound-code">404</p>
          <h1 className="notfound-title">This page doesn’t exist.</h1>
          <p className="notfound-body">The address may be mistyped, or the page may have moved. Here is what is here:</p>
          <nav className="notfound-links" aria-label="Pages on this site">
            <a href="/" onClick={(e) => { e.preventDefault(); navigate('/') }}>Home <span aria-hidden="true">→</span></a>
            {CASE_ORDER.map((slug) => (
              <a key={slug} href={`/work/${slug}`} onClick={(e) => { e.preventDefault(); navigate(`/work/${slug}`) }}>
                {caseStudies[slug].navLabel || caseStudies[slug].title} <span aria-hidden="true">→</span>
              </a>
            ))}
            <a href={CONTACT_HREF}>Email Grant <span aria-hidden="true">→</span></a>
          </nav>
        </div>
        <ChatInterface key="ask" onNavigate={navigate} />
      </>
    )
  }

  return (
    <>
      {/* Fixed weather background */}
      <div className="bg-aurora mood-dawn" aria-hidden="true" />

      {/* Sticky Header */}
      <header className={`header-sticky ${isScrolled ? 'scrolled' : ''}`}>
        <div className="header-container">
          <div className="header-inner">
            <div className="header-left">
              <div>
                <span className="header-name">Grant Zou</span>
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
      </header>
      <WaysIn onNavigate={navigate} active="home" />

      {/* Scrollable Content */}
      <div className={`responsive-container${arriving ? ' arrive' : ''}`}>

        {/* Sidebar */}
        <div className="sidebar">
          {/* The bio and links are one glass card: floating over the page on
              wide screens, the first thing in the page's flow on a phone. */}
          <div className="sidebar-card rise" style={{ '--i': 1 }}>
          <div className="sidebar-bio">
            <div className="bio-text">
              {bio.paragraphs.map((para, n) => (
                <p key={n}>
                  <Pieces
                    pieces={para}
                    renderLink={(piece, k) => (
                      <TooltipLink key={k} href={piece.href} tooltip="BPM case study" linkClass="dotted-link-court" onClick={(e) => { e.preventDefault(); navigate(piece.href) }}>{piece.text}</TooltipLink>
                    )}
                  />
                </p>
              ))}
            </div>
          </div>
          <SocialLinks />
          </div>
        </div>

        {/* Main Content */}
        <div className="main-container">
          <div className="content">
            {/* About Section */}
            <div className="section about-section rise" style={{ '--i': 0 }}>
              <div className="section-content">
                <div className="about-text">{intro.text}</div>
              </div>
            </div>

            {/* Experience Section */}
            <div className="section experience-section" id="work">
              <div className="section-title rise" style={{ '--i': 2 }}>Work experience</div>
              <div className="experience-list">
                {experience.map((exp, i) => {
                  return (
                  <div key={i} className="experience-item experience-row rise" style={{ '--i': 3 + i }}>
                    {/* When, on the left: a column of dates the eye runs down. */}
                    <div className="experience-period">{exp.period}</div>
                    <div className="experience-content">
                      {exp.groups.map((group) => (
                        // Grant's own lines, one group per product area: the
                        // product's name is the link to its write-up, and a pill
                        // beside it asks the chat for the short version.
                        <div key={group.name} className="exp-group">
                          <div className="experience-company">{group.name}</div>
                          {group.lines.length > 0 && (
                            <div className="experience-description">
                              {group.lines.map((line, n) => {
                                const linked = line.find((piece) => typeof piece !== 'string')
                                const cs = linked && caseStudies[linked.href.replace('/work/', '')]
                                return (
                                  <span key={n} className="exp-line">
                                    <Pieces
                                      pieces={line}
                                      renderLink={(piece, k) => (
                                        <a
                                          key={k}
                                          href={piece.href}
                                          className="exp-link"
                                          title={cs ? `${cs.title} · ${readMinutes(cs)} min read` : undefined}
                                          onClick={(e) => { e.preventDefault(); navigate(piece.href) }}
                                        >{piece.text}</a>
                                      )}
                                    />
                                    {cs && (
                                      <button
                                        type="button"
                                        className="exp-ask"
                                        aria-label={`Summarize ${cs.title} in the chat`}
                                        onClick={() => askGuide(`Summarize the highlights of ${cs.title} in three short points.`)}
                                      >
                                        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 2l2.2 6.6a2 2 0 0 0 1.2 1.2L22 12l-6.6 2.2a2 2 0 0 0-1.2 1.2L12 22l-2.2-6.6a2 2 0 0 0-1.2-1.2L2 12l6.6-2.2a2 2 0 0 0 1.2-1.2z" /></svg>
                                        <span className="exp-ask-label">Summarize</span>
                                      </button>
                                    )}
                                  </span>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  )
                })}
              </div>
            </div>

            {/* "Play + experiment" (Grant's name for it, 2026-12-02; it was "AI
                fun times"): things made outside client work, between the work
                experience and the footer. */}
            <div className="section projects-section rise" style={{ '--i': 3 + experience.length }}>
              <div className="section-title">Play + experiment</div>
              {projects.map((p) => {
                const cs = p.caseStudy && caseStudies[p.caseStudy]
                return (
                  <div key={p.slug} className="project">
                    <p className="project-line">{p.description}</p>
                    {cs && (
                      <a
                        href={`/work/${p.caseStudy}`}
                        className="experience-view-work"
                        onClick={(e) => { e.preventDefault(); navigate(`/work/${p.caseStudy}`) }}
                      >
                        {p.linkLabel || cs.navLabel || cs.title}{' '}
                        <span className="ew-read">({readMinutes(cs)} min read)</span>
                      </a>
                    )}
                    {p.comingSoon && (
                      <span className="experience-view-work project-soon">
                        {p.comingSoon} <span className="ew-read">(Coming soon)</span>
                      </span>
                    )}
                    {p.shots && cs && (
                      <a
                        href={`/work/${p.caseStudy}`}
                        className="project-shots"
                        aria-label={`${cs.title} screens. Open the case study`}
                        onClick={(e) => { e.preventDefault(); navigate(`/work/${p.caseStudy}`) }}
                      >
                        {p.shots.map((shot) => (
                          <img key={shot.src} src={shot.src} alt={shot.alt} className="project-shot" loading="lazy" width="585" height="1266" />
                        ))}
                      </a>
                    )}
                    {p.visual === 'vault-flower' && <VaultFlower />}
                  </div>
                )
              })}
            </div>

            {/* Footer */}
            <div className="footer" ref={footerRef}>
              <div className="footer-content">
                <div className="footer-text typewriter">
                  {typewriterText || fullText}
                  {typewriterText && <span className={`cursor ${isTyping ? 'blinking' : 'steady'}`}>|</span>}
                </div>
              </div>
              <FooterLinks />
            </div>
          </div>
        </div>
      </div>

      {/* Ask — always available, seeded per active role. It docks under the
          bio card whenever the bio is on the side (see ChatInterface). */}
      <ChatInterface key="ask" onNavigate={navigate} />
    </>
  )
}
