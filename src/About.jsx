import './About.css'
import { FaInstagram, FaGithub, FaLinkedinIn, FaRegEnvelope } from 'react-icons/fa'
import GitHubActivity from './GitHubActivity'
import { CONTACT_EMAIL, CONTACT_HREF } from './config'
import { bio, about } from './profile'
import { TooltipLink, SocialChip, CopyEmail, OutArrow, Pieces } from './links'

// The About page (/about): who Grant is outside the resume, which is Home.
// Built from the canvas board "Proposal: About me" (Grant, 2026-12-13:
// "build the Home and About proposal"): a greeting, a concrete first line,
// a menu of what is below, then what he believes, how he works with AI, what
// he builds after work, and where else to find him. The words are in
// src/profile.js, which the chat reads too.

const ELSEWHERE = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/grantxyzou', name: 'LinkedIn', Icon: FaLinkedinIn },
  { label: 'Instagram', href: 'https://instagram.com/granitez', name: 'Instagram', Icon: FaInstagram },
  { label: 'GitHub', href: 'https://github.com/grantxyzou', name: 'GitHub', Icon: FaGithub },
]

const BPM_SITE = 'https://www.motioncraft-bpm.com'

export default function About({ onNavigate, arriving = false }) {
  const [hello, ...paragraphs] = bio.paragraphs
  const sections = [about.believe, about.ai, about.afterWork]
  const go = (href) => (e) => { e.preventDefault(); onNavigate(href) }

  return (
    <div className={`about-page${arriving ? ' arrive' : ''}`}>
      <article className="about">
        <header className="about-intro rise" style={{ '--i': 0 }}>
          <h1 className="about-hello">
            {hello}{' '}<span role="img" aria-label="smiling face">🙂</span>
          </h1>
          {paragraphs.map((para, n) => (
            <p key={n} className="about-text">
              <Pieces
                pieces={para}
                renderLink={(piece, k) => (
                  <TooltipLink key={k} href={piece.href} tooltip="BPM case study" linkClass="dotted-link-court" onClick={go(piece.href)}>{piece.text}</TooltipLink>
                )}
              />
            </p>
          ))}
          {/* What is below, so a reader can pick (Grant's canvas, idea 2). */}
          <nav className="about-menu" aria-label="On this page">
            Below:{' '}
            {sections.map((s, n) => (
              <span key={s.id}>
                {n > 0 && <span aria-hidden="true"> · </span>}
                <a href={`#${s.id}`} onClick={go(`/about#${s.id}`)}>{s.menu}</a>
              </span>
            ))}
          </nav>
        </header>

        <section className="about-section rise" id={about.believe.id} style={{ '--i': 1 }}>
          <h2 className="about-label">{about.believe.label}</h2>
          <p className="about-belief">{about.believe.text}</p>
        </section>

        <section className="about-section rise" id={about.ai.id} style={{ '--i': 2 }}>
          <h2 className="about-label">{about.ai.label}</h2>
          <div className="about-cards">
            {about.ai.cards.map((card) => (
              <div key={card.title} className="about-card">
                <h3 className="about-card-title">{card.title}</h3>
                <p className="about-card-text">{card.text}</p>
              </div>
            ))}
          </div>
          <p className="about-note">{about.ai.note}</p>
        </section>

        <section className="about-section rise" id={about.afterWork.id} style={{ '--i': 3 }}>
          <h2 className="about-label">{about.afterWork.label}</h2>
          <p className="about-text">{about.afterWork.text}</p>
          <p className="about-links">
            <a href="/work/bpm" onClick={go('/work/bpm')}>Read the BPM story <span aria-hidden="true">→</span></a>
            <a href={BPM_SITE} target="_blank" rel="noopener noreferrer">
              motioncraft-bpm.com <OutArrow />
              <span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        </section>

        <section className="about-section about-elsewhere rise" style={{ '--i': 4 }} aria-labelledby="elsewhere">
          <h2 className="about-label" id="elsewhere">Elsewhere</h2>
          <div className="about-chips">
            <span className="about-chip about-chip-email">
              <SocialChip label={CONTACT_EMAIL} href={CONTACT_HREF} name="Email" Icon={FaRegEnvelope} />
              <CopyEmail />
            </span>
            {ELSEWHERE.map((link) => (
              <span key={link.name} className="about-chip"><SocialChip {...link} /></span>
            ))}
          </div>
          <GitHubActivity />
        </section>
      </article>
    </div>
  )
}
