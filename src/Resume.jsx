import './Resume.css'
import { resume, RESUME_PDF } from './resume.js'

// The resume as a page. Its print styles (Resume.css) turn the same markup
// into the one-page light PDF that the Download button serves, so the page and
// the file cannot say different things.
function Entry({ entry, onNavigate }) {
  return (
    <div className="resume-entry">
      <div className="resume-when">{entry.period}</div>
      <div className="resume-what">
        <div className="resume-entry-head">
          <span className="resume-company">{entry.company}</span>
          {entry.role && <span className="resume-role">{entry.role}</span>}
        </div>
        {entry.points && (
          <ul className="resume-points">
            {entry.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        )}
        {entry.links && (
          <div className="resume-links">
            {entry.links.map((link) => (
              <a
                key={link.href}
                className="resume-link"
                href={link.href}
                onClick={(e) => { e.preventDefault(); onNavigate(link.href) }}
              >
                {link.label} <span aria-hidden="true">→</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function Section({ title, entries, onNavigate }) {
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">{title}</h2>
      {entries.map((entry) => <Entry key={entry.company} entry={entry} onNavigate={onNavigate} />)}
    </section>
  )
}

export default function Resume({ onNavigate, arriving = false }) {
  return (
    <div className={`resume-page${arriving ? ' resume-arrive' : ''}`}>
      <article className="resume">
        <nav className="resume-actions" aria-label="Resume">
          <a className="resume-back" href="/" onClick={(e) => { e.preventDefault(); onNavigate('/') }}>
            <span aria-hidden="true">←</span> Back
          </a>
          <a className="resume-download" href={RESUME_PDF} download="Grant-Zou-Resume.pdf">
            Download PDF <span aria-hidden="true">↓</span>
          </a>
        </nav>

        <header className="resume-header">
          <h1 className="resume-name">{resume.name}</h1>
          <p className="resume-title">{resume.title}</p>
          <ul className="resume-contact">
            {resume.contact.map((c) => (
              <li key={c.label}><a href={c.href}>{c.label}</a></li>
            ))}
          </ul>
        </header>

        <p className="resume-summary">{resume.summary}</p>

        <Section title="Experience" entries={resume.experience} onNavigate={onNavigate} />
        <Section title="Projects" entries={resume.projects} onNavigate={onNavigate} />
        <Section title="Education" entries={resume.education} onNavigate={onNavigate} />
      </article>
    </div>
  )
}
