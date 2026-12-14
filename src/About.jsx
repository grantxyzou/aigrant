import './About.css'
import { FaInstagram, FaGithub, FaLinkedinIn, FaRegEnvelope } from 'react-icons/fa'
import GitHubActivity from './GitHubActivity'
import { CONTACT_EMAIL, CONTACT_HREF } from './config'
import { bio, about } from './profile'
import { PreviewLink, SocialChip, CopyEmail, Pieces } from './links'
import { previewFor } from './linkPreviews'
import { PepperBook } from './pepper'

// The About page (/about): who Grant is outside the resume, which is Home.
// Built from the canvas board "Proposal: About me" (Grant, 2026-12-13:
// "build the Home and About proposal", then his second pass the same day):
// a greeting and a concrete first line, then how he works with AI, what he
// builds after work, and where else to find him. The words are in
// src/profile.js, which the chat reads too.

const ELSEWHERE = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/grantxyzou', name: 'LinkedIn', Icon: FaLinkedinIn },
  { label: 'Instagram', href: 'https://instagram.com/granitez', name: 'Instagram', Icon: FaInstagram },
  { label: 'GitHub', href: 'https://github.com/grantxyzou', name: 'GitHub', Icon: FaGithub },
]

// Five photos from Grant (2026-12-14), cropped the way he framed them. They
// share one height, so each one's width follows its own shape (w / h); on a
// desktop the row reaches left into the empty column under the name. The
// call photo's monitor notes and the other person's video tile are blurred
// into the pixels, and re-encoding to webp drops the camera's location data.
const PHOTOS = [
  { src: '/about/racket.webp', w: 606, h: 480, alt: 'Grant and a friend, Grant holding up the first badminton racket he strung' },
  { src: '/about/cat.webp', w: 445, h: 480, alt: 'Grant’s white cat lying on its back by the window, half of Grant’s face in the frame' },
  { src: '/about/cat-held.webp', w: 495, h: 480, alt: 'Grant holding his white cat up to the camera on a video call' },
  { src: '/about/running.webp', w: 360, h: 255, alt: 'Grant running a race in the sun' },
  { src: '/about/music.webp', w: 995, h: 480, alt: 'Grant in headphones mixing on a controller, in a room lit purple' },
]

const BPM_SITE = 'https://www.motioncraft-bpm.com'
// The marketing site's own front page (from the bpm-marketing repo), not the
// case study's app screens: the card shows where the link goes.
const BPM_SITE_PREVIEW = { src: '/about/bpm-site.webp', width: 800, height: 450, title: 'motioncraft-bpm.com', subtitle: 'BPM’s own site · opens in a new tab' }

export default function About({ onNavigate, arriving = false }) {
  const [hello, ...paragraphs] = bio.paragraphs
  const go = (href) => (e) => { e.preventDefault(); onNavigate(href) }

  return (
    <main className={`about-page${arriving ? ' arrive' : ''}`}>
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
                  <PreviewLink key={k} href={piece.href} preview={previewFor(piece.href)} onClick={go(piece.href)}>{piece.text}</PreviewLink>
                )}
              />
            </p>
          ))}
          <div className="about-photos" tabIndex={0} role="region" aria-label="Photos" style={{ '--ratios': PHOTOS.reduce((sum, photo) => sum + photo.w / photo.h, 0), '--gaps': PHOTOS.length - 1 }}>
            {PHOTOS.map((photo) => (
              <img key={photo.src} className="about-photo" src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} style={{ '--ar': photo.w / photo.h }} loading="lazy" decoding="async" />
            ))}
          </div>
        </header>

        <section className="about-section rise" id={about.ai.id} style={{ '--i': 1 }}>
          <h2 className="about-label">{about.ai.label}</h2>
          <div className="about-cards">
            {about.ai.cards.map((card) => (
              <div key={card.title} className="about-card">
                <h3 className="about-card-title">{card.title}</h3>
                <p className="about-card-text">{card.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="about-section rise" id={about.afterWork.id} style={{ '--i': 2 }}>
          <h2 className="about-label">{about.afterWork.label}</h2>
          <p className="about-text">{about.afterWork.text}</p>
          <p className="about-links">
            <PreviewLink href="/work/bpm" preview={previewFor('/work/bpm')} onClick={go('/work/bpm')}>Read the BPM story</PreviewLink>
            <PreviewLink href={BPM_SITE} external preview={BPM_SITE_PREVIEW}>
              motioncraft-bpm.com
            </PreviewLink>
          </p>
        </section>

        <section className="about-section about-elsewhere rise" style={{ '--i': 3 }} aria-labelledby="elsewhere">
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

        <PepperBook />
      </article>
    </main>
  )
}
