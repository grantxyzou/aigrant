import './App.css'
import { useState, useEffect, useRef } from 'react'
import { FaInstagram, FaGithub, FaLinkedinIn } from 'react-icons/fa'
import perspectives from './perspectives.json'
import ChatInterface from './ChatInterface'
import { CONTACT_EMAIL } from './config'
import CaseStudy from './CaseStudy'
import StoryCanvas from './StoryCanvas'
import { caseStudies } from './caseStudies'
import { projects } from './projects'
import { intro, bio, experience } from './profile'

// The bio's badminton link opens the BPM case study, the same page the BPM
// project card links to. The app itself is invite-only, so a visitor who
// followed a link to it would only reach a sign-in screen.
const BPM_CASE = '/work/bpm'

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

// Phones: the same three links as the sidebar list, as one labelled row under
// the bio. LinkedIn first: it is the one a hiring manager looks for.
const SocialRowMobile = () => (
  <div className="social-row-mobile">
    <a href="https://www.linkedin.com/in/grantxyzou" target="_blank" rel="noopener noreferrer"><FaLinkedinIn aria-hidden="true" /> LinkedIn</a>
    <a href="https://github.com/grantxyzou" target="_blank" rel="noopener noreferrer"><FaGithub aria-hidden="true" /> GitHub</a>
    <a href="https://instagram.com/granitez" target="_blank" rel="noopener noreferrer"><FaInstagram aria-hidden="true" /> Instagram</a>
  </div>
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
  const [, section, slug, ...rest] = path.split('/')
  if (!rest.length && caseStudies[slug]) {
    if (section === 'work') return { kind: 'case', slug }
    if (section === 'story') return { kind: 'story', slug }
  }
  return { kind: 'notfound' }
}

// Case studies in the order the homepage lists them; "next" walks this list.
const CASE_ORDER = [
  ...experience.map((e) => e.viewWork?.replace('/work/', '')),
  ...projects.map((p) => p.caseStudy),
].filter((slug) => slug && caseStudies[slug])

const SITE_TITLE = 'Grant Zou · Product designer'

const SocialLinks = () => (
  <>
    <div className="social-link">
      <FaInstagram className="social-icon-svg" />
      <a href="https://instagram.com/granitez" target="_blank" rel="noopener noreferrer" className="social-text">@granitez</a>
    </div>
    <div className="social-link">
      <FaLinkedinIn className="social-icon-svg" />
      <a href="https://www.linkedin.com/in/grantxyzou" target="_blank" rel="noopener noreferrer" className="social-text">linkedin.com/in/grantxyzou</a>
    </div>
    <div className="social-link">
      <FaGithub className="social-icon-svg" />
      <a href="https://github.com/grantxyzou" target="_blank" rel="noopener noreferrer" className="social-text">github.com/grantxyzou</a>
    </div>
  </>
)

function TypewriterTag({ text, delay = 0, className }) {
  const [displayed, setDisplayed] = useState('')
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setDisplayed('')
    setVisible(false)

    let typeInterval = null
    // Step 1: fade in the tag pill
    const fadeTimer = setTimeout(() => setVisible(true), delay)
    // Step 2: start typing after the fade-in settles (~180ms)
    const typeTimer = setTimeout(() => {
      let i = 0
      typeInterval = setInterval(() => {
        i++
        setDisplayed(text.slice(0, i))
        if (i >= text.length) clearInterval(typeInterval)
      }, 48)
    }, delay + 200)

    return () => {
      clearTimeout(fadeTimer)
      clearTimeout(typeTimer)
      if (typeInterval) clearInterval(typeInterval)
    }
  }, [text, delay])

  return (
    <span className={`${className} tag-fade-in${visible ? ' tag-visible' : ''}`}>
      <span className="tag-sizer" aria-hidden="true">{text}</span>
      <span className="tag-typer">{displayed}</span>
    </span>
  )
}

function PerspectiveTags({ tags, perspective }) {
  const [shownTags, setShownTags] = useState(tags)
  const [isExiting, setIsExiting] = useState(false)
  const [renderKey, setRenderKey] = useState(0)

  useEffect(() => {
    setIsExiting(true)
    const t = setTimeout(() => {
      setShownTags(tags)
      setIsExiting(false)
      setRenderKey(k => k + 1)
    }, 240)
    return () => clearTimeout(t)
  }, [perspective])

  return (
    <div className={`experience-tags${isExiting ? ' tags-exiting' : ''}`}>
      {!isExiting && shownTags.map((tag, k) => (
        <TypewriterTag
          key={`${renderKey}-${k}`}
          text={tag}
          delay={k * 120}
          className="experience-tag"
        />
      ))}
    </div>
  )
}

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
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  // `to` may carry a #section (a chat citation does). The path drives routing;
  // the hash is scrolled to once the page for that path has rendered.
  const navigate = (to) => {
    window.history.pushState(null, '', to)
    const url = new URL(to, window.location.origin)
    setPath(url.pathname)
    const hash = url.hash.slice(1)
    setTimeout(() => {
      const target = hash && document.getElementById(hash)
      if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' })
    }, 60)
  }

  const fullText = "A portfolio of design process, research, and complex systems work."

  // Each page names itself in the browser tab, history and bookmarks.
  const route = matchRoute(path)
  useEffect(() => {
    const cs = route.slug && caseStudies[route.slug]
    document.title = route.kind === 'case' ? `${cs.navLabel || cs.title} · Grant Zou`
      : route.kind === 'story' ? `${cs.navLabel || cs.title}, a story · Grant Zou`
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
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }

    window.addEventListener('scroll', handleScroll)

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
        {/* The same Ask bar as the homepage. The shared key keeps one chat
            (and its conversation) alive as the reader moves between pages. */}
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
                <div className="header-ai">ai</div>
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
      <div className="responsive-container">

        {/* Phones: the reading-lens switch sits here, under the header */}
        <PerspectiveToggle perspective={perspective} setPerspective={setPerspective} className="perspectives-row-mobile" />

        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-bio">
            <div className="bio-text">
              {bio.before}<TooltipLink href={BPM_CASE} tooltip="BPM case study" linkClass="dotted-link-court" onClick={(e) => { e.preventDefault(); navigate(BPM_CASE) }}>{bio.link}</TooltipLink>{bio.after}
            </div>
          </div>
          <SocialLinks />
          <SocialRowMobile />
        </div>

        {/* Main Content */}
        <div className="main-container">
          <div className="content">
            {/* About Section */}
            <div className="section about-section">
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
              <div className="section-title">Work experience</div>
              <div className="experience-list">
                {experience.map((exp, i) => (
                  <div key={i} className={`experience-item ${i > 0 ? 'experience-border' : ''}`}>
                    <div className="experience-content">
                      <div className="experience-header">
                        <span className="experience-company">{exp.company}</span>
                        <span className="experience-period"> ({exp.period})</span>
                      </div>
                      {exp.role && (
                        <div className="experience-role">{exp.role}</div>
                      )}
                      {(() => {
                        const roleBlurb = perspective ? perspectives[perspective]?.workBlurb?.[exp.company] : null
                        const shownDescription = roleBlurb || exp.description
                        return shownDescription && (
                          <div
                            key={perspective}
                            className={`experience-description${perspective ? ' perspective-fade' : ''}`}
                          >{shownDescription}</div>
                        )
                      })()}
                      {exp.bullets && (
                        <div className="experience-bullets">
                          {exp.bullets.map((bullet, j) => (
                            <div key={j} className="experience-bullet">→ {bullet}</div>
                          ))}
                        </div>
                      )}
                      {exp.location && (
                        <div className="experience-location">{exp.location}</div>
                      )}
                      {(() => {
                        const activeTags = perspective
                          ? perspectives[perspective].workTags[exp.company]
                          : exp.tags
                        return activeTags && (
                          <PerspectiveTags
                            tags={activeTags}
                            perspective={perspective}
                          />
                        )
                      })()}
                      {exp.viewWork && (() => {
                        const cs = caseStudies[exp.viewWork.replace('/work/', '').replace(/\/$/, '')]
                        return (
                          <a
                            href={exp.viewWork}
                            className={`experience-view-work accent-${cs?.accent || 'gold'}`}
                            onClick={(e) => { e.preventDefault(); navigate(exp.viewWork) }}
                          >
                            {cs?.navLabel || cs?.title || 'Case study'}{' '}
                            <span className="ew-read">({readMinutes(cs)} min read)</span>
                          </a>
                        )
                      })()}
                      {exp.requestDetails && (
                        <a
                          className="experience-view-work"
                          href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Request: ${exp.requestDetails} details`)}`}
                        >
                          {exp.requestDetails}: details on request <span className="ew-read" aria-hidden="true">→</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected projects — SPEC §02 places this between work experience
                and the perspectives output. Built from the .experience-* class
                vocabulary so it inherits the existing responsive behaviour. */}
            <div className="section projects-section">
              <div className="section-title">Selected projects</div>
              <div className="experience-list">
                {projects.map((p, i) => (
                  <div key={p.slug} className={`experience-item ${i > 0 ? 'experience-border' : ''}`}>
                    <div className="experience-content">
                      <div className="experience-role">{p.name}</div>
                      <div className="experience-description">{p.description}</div>
                      {p.shots && p.caseStudy && (
                        <a
                          href={`/work/${p.caseStudy}`}
                          className="project-shots"
                          aria-label={`${p.name} screens. Open the case study`}
                          onClick={(e) => { e.preventDefault(); navigate(`/work/${p.caseStudy}`) }}
                        >
                          {p.shots.map((shot) => (
                            <img key={shot.src} src={shot.src} alt={shot.alt} className="project-shot" loading="lazy" width="585" height="1266" />
                          ))}
                        </a>
                      )}
                      <div className="experience-tags">
                        {p.tags.map((tag, k) => (
                          <span key={k} className="experience-tag">{tag}</span>
                        ))}
                      </div>
                      {p.url && (
                        <a
                          href={p.url}
                          className="experience-view-work"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {p.linkLabel} <span className="ew-read" aria-hidden="true">↗</span>
                        </a>
                      )}
                      {p.caseStudy && caseStudies[p.caseStudy] && (
                        <a
                          href={`/work/${p.caseStudy}`}
                          className="experience-view-work"
                          onClick={(e) => { e.preventDefault(); navigate(`/work/${p.caseStudy}`) }}
                        >
                          {caseStudies[p.caseStudy].navLabel || 'Case study'}{' '}
                          <span className="ew-read">({readMinutes(caseStudies[p.caseStudy])} min read)</span>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* The forward nudge: always there, worded for the active lens */}
            <a
              key={perspective || 'default'}
              className={`role-cta${perspective ? ' perspective-fade' : ''}`}
              href={perspective ? perspectives[perspective].cta.href : `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('From your portfolio')}`}
            >
              {perspective ? perspectives[perspective].cta.label : 'More details on request'} <span aria-hidden="true">→</span>
            </a>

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

      {/* Ask — always available, seeded per active role */}
      <ChatInterface key="ask" role={perspective} onNavigate={navigate} />
    </>
  )
}
