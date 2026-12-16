import './Resume.css'
import { resume } from './resume.js'
import { PreviewLink } from './links'

// The About link's card: Grant at his controller, and what the page holds.
// The light theme shows a daylight portrait in its place.
const ABOUT_PREVIEW = {
  src: '/about/music.webp',
  width: 995,
  height: 480,
  light: { src: '/about/grant-light.webp', width: 720, height: 450 },
  title: 'About me',
  subtitle: 'Badminton, mixing music, running, and Pepper my cat',
}
import { previewFor } from './linkPreviews'

// The resume, which is the Home page (since 2026-12-13). Its print styles
// (Resume.css) turn the same markup into the one-page light PDF that the
// menu's download icon serves, so the page and the file cannot say different
// things.
//
// The layout is Grant's own resume format: work in the wide left column, and
// about, education, achievements and skills in the narrow right one. The PDF
// also carries his name and contact lines across the top; on screen the page
// around the resume shows those (the header and "How to reach me"), so they
// are print-only here. Pieces marked screen-only are the reverse: BPM's
// numbers, the link to About, and the tools in place of the skills.
function Entry({ entry, onNavigate }) {
  const go = (href) => (e) => { e.preventDefault(); onNavigate(new URL(href, window.location.origin).pathname) }
  return (
    <div className="resume-entry">
      <h3 className="resume-entry-title">{entry.title}</h3>
      {entry.where && <p className="resume-where">{entry.where}</p>}
      {entry.note && <p className="resume-text">{entry.note}</p>}
      {entry.paragraphs?.map((pieces, n) => (
        <p key={n} className="resume-text">
          {pieces.map((piece, k) => (typeof piece === 'string' ? piece : (
            <PreviewLink
              key={k}
              className="resume-work-link"
              href={piece.href}
              preview={previewFor(piece.href)}
              // On the site the write-up opens in place; the full address is
              // for the PDF, where the same link has to work on its own.
              onClick={go(piece.href)}
            >{piece.text}</PreviewLink>
          )))}
        </p>
      ))}
      {entry.metrics && (
        <a
          href={entry.metrics.href}
          className="project-metrics resume-screen-only"
          aria-label={`${entry.title}: ${entry.metrics.items.map((m) => `${m.value} ${m.label}`).join(', ')}, ${entry.metrics.caption.toLowerCase()}. Open the case study`}
          onClick={go(entry.metrics.href)}
        >
          <span className="project-metrics-caption" aria-hidden="true">{entry.metrics.caption}</span>
          <span className="project-metrics-row" aria-hidden="true">
            {entry.metrics.items.map((m) => (
              <span key={m.label} className="project-metric">
                <span className="project-metric-value">{m.value}</span>
                <span className="project-metric-label">{m.label}</span>
              </span>
            ))}
          </span>
        </a>
      )}
    </div>
  )
}

function Section({ title, id, className = '', children }) {
  return (
    <section className={`resume-section ${className}`.trim()} id={id}>
      <h2 className="resume-section-title">{title}</h2>
      {children}
    </section>
  )
}

export default function Resume({ onNavigate, arriving = false }) {
  const entries = (list) => list.map((entry) => <Entry key={`${entry.title} ${entry.where}`} entry={entry} onNavigate={onNavigate} />)
  return (
    <main className={`resume-page${arriving ? ' resume-arrive' : ''}`}>
      <article className="resume">
        <div className="resume-sheet">
          <header className="resume-header resume-print-only">
            <h1 className="resume-name">{resume.name}</h1>
            <p className="resume-title">{resume.title}</p>
          </header>

          <ul className="resume-contact resume-print-only">
            {resume.contact.map((c) => (
              <li key={c.label}><a href={c.href}>{c.label}</a></li>
            ))}
          </ul>

          <div className="resume-main">
            <Section title="Work experience" id="work">{entries(resume.experience)}</Section>
            <Section title="Project" id="project">{entries(resume.projects)}</Section>
          </div>

          <div className="resume-about">
            <Section title="About me" id="about">
              <p className="resume-text">{resume.about}</p>
              <p className="resume-text resume-screen-only">
                <PreviewLink className="resume-more" href="/about" preview={ABOUT_PREVIEW} onClick={(e) => { e.preventDefault(); onNavigate('/about') }}>
                  More about me
                </PreviewLink>
              </p>
            </Section>
          </div>

          <div className="resume-side">
            <Section title="Education">{entries(resume.education)}</Section>
            <Section title="Achievement">{entries(resume.achievements)}</Section>
            <Section title="Skills" className="resume-print-only">
              <ul className="resume-skills">
                {resume.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </Section>
            <Section title="Tools I build with" className="resume-screen-only">
              <p className="resume-text">{resume.tools}</p>
            </Section>
          </div>
        </div>
      </article>
    </main>
  )
}
