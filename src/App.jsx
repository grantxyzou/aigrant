import './App.css'
import { useState, useEffect, useRef } from 'react'
import { FaInstagram, FaGithub, FaLinkedinIn, FaRegFileAlt } from 'react-icons/fa'
import perspectives from './perspectives.json'
import ChatInterface from './ChatInterface'
import { CONTACT_EMAIL } from './config'
import CaseStudy from './CaseStudy'
import StoryCanvas from './StoryCanvas'
import { caseStudies } from './caseStudies'
import { projects } from './projects'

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

// One line each: the 30-second rule (a recruiter skims the first line of every
// entry). Deeper detail lives in the case studies, or on request.
const experience = [
  {
    company: 'Microsoft · Azure',
    period: '2022 – Present',
    description: 'Copilot for Azure: an AI skill for cost management, an agent that guides data migration, and the design system they share.',
    tags: ['Copilot / AI', 'Agentic Design', 'Enterprise UX'],
    viewWork: '/work/azure-storage-mover-s3',
    requestDetails: 'Copilot for Azure'
  },
  {
    company: 'Jungle Scout',
    period: '2020 – 2022',
    description: "Led Advertising Analytics from 6 interviews and a 216-person survey to a shipped feature, the product's first new one since 2021.",
    tags: ['User Research', 'Data Visualization', 'Analytics UX'],
    viewWork: '/work/advertising-analytics'
  },
  {
    company: 'Visier',
    period: '2018 – 2019',
    description: 'People analytics: chart controls that kept large data sets honest, and a mobile-first careers site.',
    tags: ['Data Viz', 'Information Architecture', 'B2B SaaS'],
    viewWork: null
  },
]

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

const SocialIcons = () => (
  <div className="social-icons-row">
    <a href="https://instagram.com/granitez" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram /></a>
    <a href="https://www.linkedin.com/in/grantxyzou" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedinIn /></a>
    <a href="https://github.com/grantxyzou" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub /></a>
  </div>
)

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
    <div className="social-link social-link-last social-link-disabled">
      <FaRegFileAlt className="social-icon-svg" />
      <span className="social-text">Resume</span>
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
  const storySlug = path.startsWith('/story/') ? path.replace('/story/', '').replace(/\/$/, '') : null
  if (storySlug && caseStudies[storySlug]) {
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
  const caseSlug = path.startsWith('/work/') ? path.replace('/work/', '').replace(/\/$/, '') : null
  if (caseSlug && caseStudies[caseSlug]) {
    return (
      <>
        <div className={`bg-aurora mood-${caseStudies[caseSlug].mood || 'dawn'}`} aria-hidden="true" />
        <CaseStudy data={caseStudies[caseSlug]} onBack={() => navigate('/')} />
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
              <div className="perspectives-toggle" role="group" aria-label="Reading perspective">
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
            </div>
          </div>
        </div>
      </header>

      {/* Scrollable Content */}
      <div className="responsive-container">

        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-bio">
            <div className="bio-text">
              Grant remixes music, experiments with new technologies, and keeps rhythm in life through <TooltipLink href={BPM_CASE} tooltip="BPM case study" linkClass="dotted-link-court" onClick={(e) => { e.preventDefault(); navigate(BPM_CASE) }}>badminton</TooltipLink> and running. He sees design as storytelling: blending experience and connection, whether in beats, interfaces, or shared moments.
            </div>
          </div>
          <SocialLinks />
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
                    : 'Product designer at Microsoft Azure. I design AI and complex systems that tell the truth about their state, and I own BPM, a product built end to end with AI agents.'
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

            {/* Ask — always available, seeded per active role */}
            <ChatInterface role={perspective} onNavigate={navigate} />

            {/* Footer */}
            <div className="footer" ref={footerRef}>
              <div className="footer-content">
                <div className="footer-text typewriter">
                  {typewriterText || fullText}
                  {typewriterText && <span className={`cursor ${isTyping ? 'blinking' : 'steady'}`}>|</span>}
                </div>
                <SocialIcons />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
