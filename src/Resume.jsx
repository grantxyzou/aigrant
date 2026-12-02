import './Resume.css'
import { resume, RESUME_PDF } from './resume.js'

// The resume as a page. Its print styles (Resume.css) turn the same markup
// into the one-page light PDF that the Download button serves, so the page and
// the file cannot say different things.
//
// The layout is Grant's own resume format: name and contact across the top,
// work in the wide left column, and about, education, achievements and skills
// in the narrow right one.
function Entry({ entry, onNavigate }) {
  return (
    <div className="resume-entry">
      <h3 className="resume-entry-title">{entry.title}</h3>
      {entry.where && <p className="resume-where">{entry.where}</p>}
      {entry.note && <p className="resume-text">{entry.note}</p>}
      {entry.paragraphs?.map((pieces, n) => (
        <p key={n} className="resume-text">
          {pieces.map((piece, k) => (typeof piece === 'string' ? piece : (
            <a
              key={k}
              className="resume-work-link"
              href={piece.href}
              // On the site the write-up opens in place; the full address is
              // for the PDF, where the same link has to work on its own.
              onClick={(e) => { e.preventDefault(); onNavigate(new URL(piece.href).pathname) }}
            >{piece.text}</a>
          )))}
        </p>
      ))}
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="resume-section">
      <h2 className="resume-section-title">{title}</h2>
      {children}
    </section>
  )
}

export default function Resume({ onNavigate, arriving = false }) {
  const entries = (list) => list.map((entry) => <Entry key={`${entry.title} ${entry.where}`} entry={entry} onNavigate={onNavigate} />)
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

        <div className="resume-sheet">
          <header className="resume-header">
            <h1 className="resume-name">{resume.name}</h1>
            <p className="resume-title">{resume.title}</p>
          </header>

          <ul className="resume-contact">
            {resume.contact.map((c) => (
              <li key={c.label}><a href={c.href}>{c.label}</a></li>
            ))}
          </ul>

          <div className="resume-main">
            <Section title="Work experience">{entries(resume.experience)}</Section>
            <Section title="Projects">{entries(resume.projects)}</Section>
          </div>

          <div className="resume-about">
            <Section title="About me">
              <p className="resume-text">{resume.about}</p>
            </Section>
          </div>

          <div className="resume-side">
            <Section title="Education">{entries(resume.education)}</Section>
            <Section title="Achievements">{entries(resume.achievements)}</Section>
            <Section title="Skills">
              <ul className="resume-skills">
                {resume.skills.map((skill) => <li key={skill}>{skill}</li>)}
              </ul>
            </Section>
          </div>
        </div>
      </article>
    </div>
  )
}
