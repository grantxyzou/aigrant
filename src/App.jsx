import './App.css'
import { useState, useEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { FaInstagram, FaGithub, FaLinkedinIn, FaRegFileAlt } from 'react-icons/fa'
import perspectives from './perspectives.json'
import ChatInterface from './ChatInterface'
import { CONTACT_EMAIL } from './config'
import CaseStudy from './CaseStudy'
import StoryCanvas from './StoryCanvas'
import GitHubActivity from './GitHubActivity'
import VaultFlower from './VaultFlower'
import Resume from './Resume'
import { caseStudies } from './caseStudies'
import { projects } from './projects'
import { intro, bio, experience } from './profile'
import { askGuide } from './askGuide'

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

// The reading-lens switch. Rendered twice: in the header on wide screens, and
// as its own row under the header on phones, where the header has no room.
const PerspectiveToggle = ({ perspective, setPerspective, className = '' }) => (
  <div className={`perspectives-toggle ${className}`} role="group" aria-label="Read this page as">
    <span className="perspectives-label" aria-hidden="true">read as</span>
    {['recruiter', 'collaborator', 'client'].map(p => (
      <button
        key={p}
        className={`perspectives-option${perspective === p ? ' active' : ''}`}
        onClick={() => setPerspective(prev => prev === p ? null : p)}
        aria-pressed={perspective === p}
      >
        {p}
      </button>
    ))}
  </div>
)

// Which page a path is. Anything unknown is "notfound", so a mistyped address
// says so instead of silently showing the homepage.
const matchRoute = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/' || path === '/index.html') return { kind: 'home' }
  if (path === '/resume') return { kind: 'resume' }
  const [, section, slug, ...rest] = path.split('/')
  if (!rest.length && caseStudies[slug]) {
    if (section === 'work') return { kind: 'case', slug }
    if (section === 'story') return { kind: 'story', slug }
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

// The bio card's links, under "How to reach me": an icon and the handle each,
// one per row, in Grant's order (canvas, 2026-12-02). GitHub comes last so its
// year of contributions can sit right under it.
const SOCIALS = [
  { label: 'granitez', href: 'https://instagram.com/granitez', name: 'Instagram', Icon: FaInstagram },
  { label: 'grantxyzou', href: 'https://www.linkedin.com/in/grantxyzou', name: 'LinkedIn', Icon: FaLinkedinIn },
  { label: 'Resume', href: '/resume', name: 'Resume', Icon: FaRegFileAlt },
  { label: 'grantxyzou', href: 'https://github.com/grantxyzou', name: 'GitHub', Icon: FaGithub },
]

const SocialLinks = ({ onNavigate }) => (
  <nav className="social-list" aria-labelledby="reach-me">
    <p id="reach-me" className="social-title">How to reach me</p>
    {SOCIALS.map(({ label, href, name, Icon }) => {
      const external = href.startsWith('http')
      return (
        <a
          key={name}
          href={href}
          className="social-chip"
          aria-label={label === name ? undefined : `${name}: ${label}`}
          {...(external
            ? { target: '_blank', rel: 'noopener noreferrer' }
            : { onClick: (e) => { e.preventDefault(); onNavigate(href) } })}
        >
          <Icon className="social-chip-icon" aria-hidden="true" />
          <span className="social-chip-label">{label}</span>
        </a>
      )
    })}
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
  const [perspective, setPerspective] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    const as = params.get('as')
    return ['recruiter', 'collaborator', 'client'].includes(as) ? as : null
  })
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
      : SITE_TITLE
    // A missing page should not be indexed as if it were the homepage.
    let robots = document.querySelector('meta[name="robots"]')
    if (route.kind === 'notfound') {
      if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots) }
      robots.content = 'noindex'
    } else if (robots) robots.remove()
  }, [route.kind, route.slug])


  // Sync URL param with perspective
  useEffect(() => {
    const url = new URL(window.location)
    if (perspective) {
      url.searchParams.set('as', perspective)
    } else {
      url.searchParams.delete('as')
    }
    window.history.replaceState(null, '', perspective ? url : url.pathname)
  }, [perspective])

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
          contactHref={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`About ${caseStudies[caseSlug].navLabel || caseStudies[caseSlug].title}`)}`}
        />
        {/* The same chat as the homepage. The shared key keeps one chat (and
            its conversation) alive as the reader moves between pages. */}
        <ChatInterface key="ask" role={perspective} onNavigate={navigate} />
      </>
    )
  }

  if (route.kind === 'resume') {
    return (
      <>
        <div className="bg-aurora mood-dawn" aria-hidden="true" />
        <Resume onNavigate={navigate} arriving={arriving} />
        <ChatInterface key="ask" role={perspective} onNavigate={navigate} />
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
            <a href={`mailto:${CONTACT_EMAIL}`}>Email Grant <span aria-hidden="true">→</span></a>
          </nav>
        </div>
        <ChatInterface key="ask" role={perspective} onNavigate={navigate} />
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
            <div className="header-right">
              <PerspectiveToggle perspective={perspective} setPerspective={setPerspective} className="perspectives-in-header" />
            </div>
          </div>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className={`responsive-container${arriving ? ' arrive' : ''}`}>

        {/* Phones: the reading-lens switch sits here, under the header */}
        <PerspectiveToggle perspective={perspective} setPerspective={setPerspective} className="perspectives-row-mobile" />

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
          <SocialLinks onNavigate={navigate} />
          </div>
        </div>

        {/* Main Content */}
        <div className="main-container">
          <div className="content">
            {/* About Section */}
            <div className="section about-section rise" style={{ '--i': 0 }}>
              <div className="section-content">
                <div
                  key={perspective}
                  className={`about-text${perspective ? ' perspective-fade' : ''}`}
                >
                  {perspective
                    ? perspectives[perspective].intro
                    : intro.text
                  }
                </div>
              </div>
            </div>

            {/* Experience Section */}
            <div className="section experience-section" id="work">
              <div className="section-title rise" style={{ '--i': 2 }}>Work experience</div>
              <div className="experience-list">
                {experience.map((exp, i) => {
                  const roleBlurb = perspective ? perspectives[perspective]?.workBlurb?.[exp.company] : null
                  const mailto = (what) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Request: ${what} details`)}`
                  return (
                  <div key={i} className="experience-item experience-row rise" style={{ '--i': 3 + i }}>
                    {/* When, on the left: a column of dates the eye runs down. */}
                    <div className="experience-period">{exp.period}</div>
                    <div className="experience-content">
                      {roleBlurb ? (
                        // A "read as" lens swaps in its own plain wording, with
                        // the write-ups as a row of links (its wording has none).
                        <>
                          <div className="experience-company">{exp.company}</div>
                          <div key={perspective} className="experience-description perspective-fade">{roleBlurb}</div>
                          {(exp.viewWork.length > 0 || exp.requestDetails) && (
                            <div className="experience-links">
                              {exp.viewWork.map((href) => {
                                const cs = caseStudies[href.replace('/work/', '').replace(/\/$/, '')]
                                return (
                                  <a
                                    key={href}
                                    href={href}
                                    className={`experience-view-work accent-${cs?.accent || 'gold'}`}
                                    onClick={(e) => { e.preventDefault(); navigate(href) }}
                                  >
                                    {cs?.navLabel || cs?.title || 'Case study'}{' '}
                                    <span className="ew-read">({readMinutes(cs)} min read)</span>
                                  </a>
                                )
                              })}
                              {exp.requestDetails && (
                                <a className="experience-view-work" href={mailto(exp.requestDetails)}>
                                  {exp.requestDetails}: details on request <span className="ew-read" aria-hidden="true">→</span>
                                </a>
                              )}
                            </div>
                          )}
                        </>
                      ) : exp.groups.map((group) => (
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
                          {group.requestDetails && (
                            <div className="experience-links">
                              <a className="experience-view-work" href={mailto(group.requestDetails)}>
                                {group.requestDetails}: details on request <span className="ew-read" aria-hidden="true">→</span>
                              </a>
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

            {/* The forward nudge, under a "read as" lens only: worded for it */}
            {perspective && (
              <a key={perspective} className="role-cta perspective-fade" href={perspectives[perspective].cta.href}>
                {perspectives[perspective].cta.label} <span aria-hidden="true">→</span>
              </a>
            )}

            {/* Footer */}
            <div className="footer" ref={footerRef}>
              <div className="footer-content">
                <div className="footer-text typewriter">
                  {typewriterText || fullText}
                  {typewriterText && <span className={`cursor ${isTyping ? 'blinking' : 'steady'}`}>|</span>}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ask — always available, seeded per active role. It docks under the
          bio card whenever the bio is on the side (see ChatInterface). */}
      <ChatInterface key="ask" role={perspective} onNavigate={navigate} />
    </>
  )
}
