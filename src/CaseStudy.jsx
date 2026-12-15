import './CaseStudy.css'
import { useEffect, useRef, useState } from 'react'
import { BPM_STATS_URL } from './config'
import CaseVisual, { PauseButton } from './CaseVisuals'
import { highlightParts } from './highlights'
import { PreviewLink } from './links'
import { readProgress, saveProgress } from './readState'
import { PepperSpot } from './pepper'
import { CASE_PEPPER } from './pepperState'

// Presentational case-study page. Framework-portable (no Vite/Next specifics),
// so it survives the eventual Next.js migration — only the routing shim changes.
//
// Props:
//   data   — one entry from caseStudies.js
//   onBack — optional handler for the "Back" link (SPA nav). Falls back to href="/".

// Live totals from BPM, through the site's own /api/bpm-stats. It renders
// only when real numbers arrive: while loading, or if BPM can't be read, the
// page keeps the dated figures already written in the prose and shows nothing
// here — no placeholder zeros.
function BpmLiveStats() {
  const [stats, setStats] = useState(null)
  useEffect(() => {
    let live = true
    fetch(BPM_STATS_URL, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (live && data?.success) setStats(data.stats) })
      .catch(() => {})
    return () => { live = false }
  }, [])
  if (!stats) return null
  const tiles = [
    [stats.rosterSize, 'members on the roster'],
    [stats.playedLast4Sessions, 'played in the last 4 sessions'],
    [stats.openedLast28Days, 'opened the app in the last 28 days'],
  ].filter(([n]) => typeof n === 'number')
  const asOf = stats.asOf ? new Date(stats.asOf).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : null
  return (
    <aside className="cs-live" aria-label="Live numbers from BPM">
      <div className="cs-live-label"><span className="cs-live-dot" aria-hidden="true" />Live from BPM{asOf ? ` · ${asOf}` : ''}</div>
      <div className="cs-live-row">
        {tiles.map(([n, label]) => (
          <div key={label} className="cs-live-tile">
            <div className="cs-live-num">{n}</div>
            <div className="cs-live-text">{label}</div>
          </div>
        ))}
      </div>
    </aside>
  )
}

// A block written from other sections (a composed story) names them, each a
// link to the section it came from.
function Cites({ cites, onCite }) {
  if (!cites?.length) return null
  return (
    <div className="cs-cites">
      <span className="cs-cites-label">Source</span>
      {cites.map((c) => (
        <PreviewLink
          key={c.href}
          href={c.href}
          className="cs-cite"
          onClick={(e) => { if (onCite) { e.preventDefault(); onCite(c.href) } }}
        >{c.label}</PreviewLink>
      ))}
    </div>
  )
}

// The page's top in three plain lines (Problem, Reframe, Outcome), in the
// body's own type, no card. **bold** and _italic_ in the text become b and i.
function Highlights({ items }) {
  return (
    <dl className="cs-highlights" id="highlights">
      {items.map((h) => (
        <div key={h.term} className="cs-highlight">
          <dt>{h.term}</dt>
          <dd>
            {highlightParts(h.text).map((part, i) => (
              part.bold ? <b key={i}>{part.text}</b> : part.italic ? <i key={i}>{part.text}</i> : part.text
            ))}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Section({ block, onCite }) {
  if (block.liveStats === 'bpm') return <BpmLiveStats />

  if (block.visual) return <CaseVisual name={block.visual} caption={block.figure} />

  if (block.callout) {
    return (
      <aside className="cs-callout" id={block.id}>
        <div className="cs-callout-label">{block.callout.label}</div>
        {block.callout.body.map((p, i) => (
          <p key={i} className="cs-callout-body">{p}</p>
        ))}
        <Cites cites={block.cites} onCite={onCite} />
      </aside>
    )
  }

  if (block.figure && block.images) {
    return (
      <figure className={`cs-figure-shots${block.wide ? ' cs-figure-wide' : ''}${block.pair ? ' cs-figure-pair' : ''}${block.flat ? ' cs-figure-flat' : ''}`}>
        {/* A row that scrolls sideways takes keyboard focus, so arrow keys can
            scroll it; a pair never scrolls, so it does not. */}
        <div className="cs-shots-row" {...(block.pair ? {} : { tabIndex: 0, role: 'region', 'aria-label': block.figure })}>
          {block.images.map((img) => (
            <img key={img.src} src={img.src} alt={img.alt} className="cs-shot" loading="lazy" />
          ))}
        </div>
        <figcaption className="cs-figure-caption">{block.figure}</figcaption>
      </figure>
    )
  }

  if (block.figure) {
    return (
      <figure className="cs-figure" aria-label={block.figure}>
        <span className="cs-figure-caption">{block.figure}</span>
      </figure>
    )
  }

  return (
    <section className="cs-section" id={block.id}>
      {block.heading && <h2 className="cs-heading">{block.heading}</h2>}
      {block.body && block.body.map((p, i) => (
        <p key={i} className="cs-body">{p}</p>
      ))}
      {block.list && (
        <ul className="cs-list">
          {block.list.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      )}
      <Cites cites={block.cites} onCite={onCite} />
    </section>
  )
}

// The product's own site, as one card that is all link: a phone playing the
// app's sign-up loop beside the site's headline. The loop is muted and plays
// on its own (as the site's hero does); asked for less motion, it stays on
// its first frame.
function SiteCard({ site }) {
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    const v = video.current
    if (!v) return
    v.muted = true // React does not set the attribute, and phones only autoplay muted video
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    const apply = () => (still?.matches ? v.pause() : v.play().catch(() => {}))
    const sync = () => setPlaying(!v.paused)
    v.addEventListener('play', sync)
    v.addEventListener('pause', sync)
    apply()
    still?.addEventListener('change', apply)
    return () => {
      still?.removeEventListener('change', apply)
      v.removeEventListener('play', sync)
      v.removeEventListener('pause', sync)
    }
  }, [])
  // The loop can be stopped (anything that moves for more than five seconds
  // must have a way to stop it). The whole card is still the link: the link
  // stretches over it, and only this button sits above it.
  const toggle = () => {
    const v = video.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }
  return (
    <div className="cs-site">
      <span className="cs-site-phone">
        <video ref={video} poster={site.poster} muted loop playsInline autoPlay preload="metadata" aria-hidden="true">
          {site.sources.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
        </video>
        <PauseButton playing={playing} onToggle={toggle} what="the video" className="cs-site-pause" />
      </span>
      <a
        className="cs-site-copy cs-site-link"
        href={site.href}
        target="_blank"
        rel="noopener"
        aria-label={`${site.cta}: ${site.domain} (opens in a new tab)`}
      >
        <span className="cs-site-kicker">{site.kicker}</span>
        <span className="cs-site-headline">{site.headline}</span>
        <span className="cs-site-cta">
          {site.cta}
        </span>
        <span className="cs-site-domain">{site.domain}</span>
      </a>
    </div>
  )
}

export default function CaseStudy({ data, onBack, onCite, onNavigate, others = [], recordRead = false, arriving = false, manageScroll = true, topBack = true }) {
  // Restore scroll to top when a case study opens.
  // Open at the top, or at the section a link named (/work/<slug>#<id>):
  // the Ask chat's citations point at sections.
  // The site's router does this itself (manageScroll={false}), so it can put
  // the reader back where they were; the story view still relies on it.
  useEffect(() => {
    if (!manageScroll) return
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1))
    if (target) target.scrollIntoView({ block: 'start' })
    else window.scrollTo(0, 0)
  }, [data?.slug, manageScroll])

  // How far the visitor has read: how far down they have scrolled toward the
  // end, kept at its furthest. It is 1 (read) once the end scrolls into view.
  // Only real scrolling counts: opening a page is not reading it, and the
  // page a reader arrives from must not lend its position to this one.
  // The cards for the other case studies show it.
  const end = useRef(null)
  const [progress, setProgress] = useState(readProgress)
  useEffect(() => { setProgress(readProgress()) }, [data?.slug])
  useEffect(() => {
    const slug = data?.slug
    if (!recordRead || !slug) return
    let frame = 0
    const measure = () => {
      frame = 0
      if (!end.current) return
      const endTop = end.current.getBoundingClientRect().top + window.scrollY
      saveProgress(slug, window.scrollY / Math.max(1, endTop - window.innerHeight))
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(measure) }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [data?.slug, recordRead])

  if (!data) return null

  const handleBack = (e) => {
    if (onBack) { e.preventDefault(); onBack() }
  }

  return (
    <main className={`cs-page cs-accent-${data.accent || 'gold'}${arriving ? ' cs-arrive' : ''}`}>
      <div className="cs-container">
        {/* On the site's own case studies the menu carries Back (topBack is
            off); the story canvas keeps this one. */}
        {topBack && <a href="/" className="cs-back" onClick={handleBack}>Back</a>}

        <header className="cs-hero">
          <h1 className="cs-title">{data.title}</h1>
          {data.subtitle && <p className="cs-subtitle">{data.subtitle}</p>}
          {data.notice}
          {data.highlights && <Highlights items={data.highlights} />}
          {data.site && <SiteCard site={data.site} />}

          {data.meta && (
            <dl className="cs-meta">
              {data.meta.map((m, i) => (
                <div key={i} className="cs-meta-row">
                  <dt>{m.label}</dt>
                  <dd>{m.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {data.tags && (
            <div className="cs-tags">
              {data.tags.map((t, i) => <span key={i} className="cs-tag">{t}</span>)}
            </div>
          )}
        </header>

        <div className="cs-body-blocks">
          {data.sections.map((block, i) => <Section key={i} block={block} onCite={onCite} />)}
        </div>

        {/* The way onward: every other case study, each as the skill it shows
            (Grant, 2026-12-14). The Back and Get in touch row under it went
            the same day: the menu carries Back, the Ask bar and Home carry
            the contact. A page with no others (the story canvas) has no end. */}
        {others.length > 0 && (
          <footer className="cs-end" ref={end}>
            {/* Pepper, on the line (pepper.jsx). */}
            {CASE_PEPPER[data.slug] && (
              <PepperSpot id={CASE_PEPPER[data.slug].id} pose={CASE_PEPPER[data.slug].pose} className="pepper-on-end" />
            )}
            <nav className="cs-more" aria-labelledby="cs-more-label">
              <h2 id="cs-more-label" className="cs-more-label">More of what I do</h2>
              <div className="cs-more-grid">
                {others.map((o) => {
                  const part = progress[o.slug] || 0
                  const done = part >= 1
                  // Under 5% is a glance at the top, not a start: it reads 0%.
                  const pct = done ? 100 : part >= 0.05 ? Math.round(part * 100) : 0
                  return (
                    <a
                      key={o.href}
                      href={o.href}
                      className={`cs-more-card${done ? ' is-read' : ''}`}
                      onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate(o.href) } }}
                    >
                      <span className="cs-more-skill">{o.skill}</span>
                      {o.line && <span className="cs-more-line">{o.line}</span>}
                      <span className="cs-more-meta">{o.project} · {o.minutes} min read</span>
                      <span className="cs-more-progress">
                        <span className="cs-more-progress-label">Reading progress</span>
                        <span
                          className="cs-more-progress-bar"
                          role="progressbar"
                          aria-label={`Reading progress, ${o.project}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={pct}
                        >
                          <span style={{ width: `${pct}%` }} />
                        </span>
                        <span className="cs-more-progress-value">{pct}%</span>
                      </span>
                    </a>
                  )
                })}
              </div>
            </nav>
          </footer>
        )}
      </div>
    </main>
  )
}
