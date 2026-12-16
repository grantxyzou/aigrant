import './About.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { lensMap } from './lensMap'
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
  { src: '/about/racket.webp', w: 606, h: 480, name: 'the racket', alt: 'Grant and a friend, Grant holding up the first badminton racket he strung' },
  { src: '/about/cat.webp', w: 445, h: 480, name: 'the cat', alt: 'Grant’s white cat lying on its back by the window, half of Grant’s face in the frame' },
  { src: '/about/cat-held.webp', w: 495, h: 480, name: 'the cat on a call', alt: 'Grant holding his white cat up to the camera on a video call' },
  { src: '/about/running.webp', w: 360, h: 255, name: 'the race', alt: 'Grant running a race in the sun' },
  { src: '/about/music.webp', w: 995, h: 480, name: 'the music', alt: 'Grant in headphones mixing on a controller, in a room lit purple' },
]

// The photo row and its lens (Grant, 2026-12-15: "the clear part to look like
// a lens that user can grab and slide so where ever the lense lands it will
// show the pictires"). On a desktop the row sits under a sheet of frosted
// glass with one clear lens in it, as wide as the text column. `at` is where
// the lens is along its track: 0 at the left end, 1 at the right, where it
// starts. Drag it, or focus it and use the arrow keys. The blur is only
// paint: every photo keeps its description for a screen reader wherever the
// lens is. On a phone there is no glass and the row is a strip you swipe.
//
// The lens is liquid glass (Grant, 2026-12-15: "make it liquid glass"), the
// menu's material without the smoke: its middle is true, so the photos read,
// and its rim bends what is behind it inward, the way a thick pane does.
// The bend is an SVG filter behind the lens, which only Chromium can draw
// (App.jsx sets data-lens there); elsewhere the lens is clear glass, lit the
// same. The rim is a fixed width in pixels, so the filter is drawn for the
// lens's measured size.
//
// Two things tell a visitor the lens moves (Grant, 2026-12-16: "missing
// something like affordance"): the first time the row is on screen the lens
// slides a little way left and springs back, like a drawer popping open a
// finger's width, and a click on a frosted photo brings the lens to it.
// And one thing rewards the visitor who slides it all the way (his pick of
// "a note hidden in the frost"): a line on the first photo, a smudge under
// the frost and readable only under the lens.
const LENS_STEP = 0.1
const LENS_NUDGE = 64 // px the lens moves to show it can
// The hidden line. It is a sentence from the introduction on Home
// (profile.js), chosen because it is what the lens does; it is Grant's to
// replace with any line he likes.
const LENS_NOTE = 'Complex systems need clear state.'
let nudged = false // once per visit to the site, not once per visit to About
const LENS_BEND = 18 // px the picture moves at the lens's left and right edges
const LENS_RIM = 26 // px of those edges that bend
// Top and bottom, the lens overhangs the photos by 18px of empty sheet. The
// bend there stays inside that margin, so it never stretches the photos'
// rounded corners up into the rim.
const LENS_LIP = { rim: 14, bend: 9 }

// A rim's worth of bend at each end and none between: steep at the edge and
// easing out, like the roll of a glass edge. `bend` is how far the picture
// moves at the very edge, as a share of LENS_BEND.
const rimStops = (length, rimPx = LENS_RIM, bend = LENS_BEND) => {
  const rim = Math.min(0.5, rimPx / length)
  const pull = (share) => Math.round(127 * share * (bend / LENS_BEND))
  return [[0, 128 + pull(1)], [rim * 0.35, 128 + pull(0.38)], [rim, 128], [1 - rim, 128], [1 - rim * 0.35, 128 - pull(0.38)], [1, 128 - pull(1)]]
}

function PhotoRow() {
  const [at, setAt] = useState(1)
  const [dragging, setDragging] = useState(false)
  const glass = useRef(null)
  const lens = useRef(null)
  const grab = useRef(null)
  const [inView, setInView] = useState('')
  const [size, setSize] = useState(null)
  const [nudging, setNudging] = useState(false)
  const touched = useRef(false)
  const timers = useRef([])

  // Once the visitor has moved the lens, the hint has nothing left to say.
  const takeOver = () => {
    touched.current = true
    timers.current.forEach(clearTimeout)
    timers.current = []
    setNudging(false)
  }

  useEffect(() => {
    const sheet = glass.current
    if (nudged || !sheet || typeof IntersectionObserver === 'undefined') return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      watch.disconnect()
      // A phone has no glass, so the sheet has no width and nothing moves.
      const room = lens.current ? sheet.clientWidth - lens.current.offsetWidth : 0
      if (nudged || touched.current || room <= 0) return
      nudged = true
      later(() => { setNudging(true); setAt(1 - Math.min(0.5, LENS_NUDGE / room)) }, 700)
      later(() => setAt(1), 1150)
      later(() => setNudging(false), 1800)
    }, { threshold: 0.9 })
    watch.observe(sheet.parentElement)
    const pending = timers.current
    return () => { watch.disconnect(); pending.forEach(clearTimeout) }
  }, [])

  useEffect(() => {
    const el = lens.current
    if (!el || typeof ResizeObserver === 'undefined') return undefined
    const measure = () => setSize(el.offsetWidth && el.offsetHeight ? { w: el.offsetWidth, h: el.offsetHeight } : null)
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [])

  const bend = useMemo(() => size && {
    across: lensMap("x2='1' y2='0'", (v) => `rgb(${v},0,0)`, rimStops(size.w)),
    down: lensMap("x2='0' y2='1'", (v) => `rgb(0,${v},0)`, rimStops(size.h, LENS_LIP.rim, LENS_LIP.bend)),
    // The filter measures in fractions of the lens; this is LENS_BEND either way.
    scale: (2 * LENS_BEND) / Math.sqrt((size.w * size.w + size.h * size.h) / 2),
  }, [size])

  const travel = () => (glass.current && lens.current ? glass.current.clientWidth - lens.current.offsetWidth : 0)

  // Which photos the lens shows, for the slider's spoken value: a photo
  // counts when its middle is under the lens. Worked out from where the lens
  // is going, not where a transition has it right now.
  const describe = (next) => {
    const sheet = glass.current?.getBoundingClientRect()
    if (!sheet || !lens.current) return ''
    const left = sheet.left + travel() * next
    const right = left + lens.current.offsetWidth
    const names = [...glass.current.parentElement.querySelectorAll('.about-photo')]
      .map((img, n) => ({ mid: img.getBoundingClientRect().left + img.offsetWidth / 2, name: PHOTOS[n].name }))
      .filter((photo) => photo.mid >= left && photo.mid <= right)
      .map((photo) => photo.name)
    return names.length ? `Showing ${names.join(', ')}` : ''
  }

  const moveTo = (next) => {
    const clamped = Math.min(1, Math.max(0, next))
    setAt(clamped)
    setInView(describe(clamped))
  }

  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const room = travel()
    if (room <= 0) return
    takeOver()
    e.currentTarget.setPointerCapture(e.pointerId)
    grab.current = { x: e.clientX, at, room }
    setDragging(true)
  }
  const onPointerMove = (e) => {
    if (!grab.current) return
    moveTo(grab.current.at + (e.clientX - grab.current.x) / grab.current.room)
  }
  const release = () => {
    grab.current = null
    setDragging(false)
  }
  const onKeyDown = (e) => {
    const steps = { ArrowLeft: -LENS_STEP, ArrowDown: -LENS_STEP, ArrowRight: LENS_STEP, ArrowUp: LENS_STEP, PageDown: -0.5, PageUp: 0.5, Home: -1, End: 1 }
    if (!(e.key in steps)) return
    e.preventDefault()
    takeOver()
    moveTo(at + steps[e.key])
  }
  // A click on the frost brings the lens there, its middle on the click.
  const bringTo = (e) => {
    const room = travel()
    if (room <= 0) return
    takeOver()
    moveTo((e.clientX - glass.current.getBoundingClientRect().left - lens.current.offsetWidth / 2) / room)
  }

  return (
    <div className="about-photos" tabIndex={0} role="region" aria-label="Photos" style={{ '--ratios': PHOTOS.reduce((sum, photo) => sum + photo.w / photo.h, 0), '--gaps': PHOTOS.length - 1, '--first': PHOTOS[0].w / PHOTOS[0].h }}>
      {PHOTOS.map((photo) => (
        <img key={photo.src} className="about-photo" src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} style={{ '--ar': photo.w / photo.h }} loading="lazy" decoding="async" />
      ))}
      <p className="about-note">{LENS_NOTE}</p>
      <div ref={glass} className={`about-glass${dragging ? ' is-dragging' : ''}${nudging ? ' is-nudging' : ''}`} style={{ '--lens-at': at }}>
        {bend && (
          <svg className="about-lens-defs" aria-hidden="true" focusable="false">
            <defs>
              <filter id="about-lens-bend" primitiveUnits="objectBoundingBox" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
                <feImage href={bend.across} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="across" />
                <feImage href={bend.down} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="down" />
                <feComposite in="across" in2="down" operator="arithmetic" k2="1" k3="1" result="map" />
                <feDisplacementMap in="SourceGraphic" in2="map" scale={bend.scale} xChannelSelector="R" yChannelSelector="G" result="bent" />
                <feColorMatrix in="bent" type="saturate" values="1.15" />
              </filter>
            </defs>
          </svg>
        )}
        <span className="about-frost about-frost-left" aria-hidden="true" onClick={bringTo} />
        <span className="about-frost about-frost-right" aria-hidden="true" onClick={bringTo} />
        <div
          ref={lens}
          className={`about-lens${bend ? ' bends' : ''}`}
          role="slider"
          tabIndex={0}
          aria-label="Photo lens"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(at * 100)}
          aria-valuetext={inView || undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          onLostPointerCapture={release}
          onKeyDown={onKeyDown}
          onFocus={() => setInView(describe(at))}
        />
      </div>
    </div>
  )
}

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
          <PhotoRow />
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
