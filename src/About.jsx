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
// glass with one clear lens in it, which starts as wide as the text column
// and over it. Drag it, or focus it and use the arrow keys. The blur is only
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
//
// The lens also changes width (Grant, 2026-12-16: "increase and decrease in
// width by snapping to the images"). Each side has an edge to pull. It
// follows the hand, and when let go it settles on the nearest gap between
// two photos, so the lens frames whole pictures. Sliding does the same (his
// pick the same day, "snap sliding too"): the lens follows the hand, and let
// go it settles over the nearest run of as many photos as it held, taking
// their width. So at rest, once touched, it always frames whole photos.
const LENS_NUDGE = 64 // px the lens moves to show it can
const LENS_MIN = 72 // px: the lens is never pulled narrower than this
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
const rimPull = (share, bend = LENS_BEND) => Math.round(127 * share * (bend / LENS_BEND))
const rimStops = (length, rimPx, bend) => {
  const rim = Math.min(0.5, rimPx / length)
  return [[0, 128 + rimPull(1, bend)], [rim * 0.35, 128 + rimPull(0.38, bend)], [rim, 128], [1 - rim, 128], [1 - rim * 0.35, 128 - rimPull(0.38, bend)], [1, 128 - rimPull(1, bend)]]
}
// The left and right rims are two fixed pictures, each a rim wide, laid at
// the lens's two ends over a still middle. The lens's width changes while an
// edge is pulled, and this way only where the pictures sit changes with it:
// nothing is redrawn on the way.
const across = (stops) => lensMap("x2='1' y2='0'", (v) => `rgb(${v},0,0)`, stops)
const RIM_LEFT = across([[0, 128 + rimPull(1)], [0.35, 128 + rimPull(0.38)], [1, 128]])
const RIM_RIGHT = across([[0, 128], [0.65, 128 - rimPull(0.38)], [1, 128 - rimPull(1)]])

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

// Where things are on the sheet, as shares of its width: `marks` are the
// places an edge can settle (the sheet's two ends and the middle of each gap
// between photos), `mids` the middle of each photo.
const layoutOf = (sheet) => {
  const box = sheet.getBoundingClientRect()
  const photos = [...sheet.parentElement.querySelectorAll('.about-photo')].map((img) => img.getBoundingClientRect())
  const share = (x) => (x - box.left) / box.width
  return {
    marks: [0, ...photos.slice(1).map((photo, n) => share((photos[n].right + photo.left) / 2)), 1],
    mids: photos.map((photo) => share((photo.left + photo.right) / 2)),
  }
}
const nearestMark = (marks, x) => marks.reduce((best, mark, n) => (Math.abs(mark - x) < Math.abs(marks[best] - x) ? n : best), 0)
// The run of `count` whole photos whose middle is nearest `centre`: the mark
// it starts on.
const runNear = (marks, count, centre) => {
  const middle = (n) => (marks[n] + marks[n + count]) / 2
  let best = 0
  for (let n = 1; n + count < marks.length; n += 1) if (Math.abs(middle(n) - centre) < Math.abs(middle(best) - centre)) best = n
  return best
}

function PhotoRow() {
  // The lens's two edges, as shares of the sheet's width. Null until the
  // visitor moves it: until then the stylesheet has it over the text column.
  const [span, setSpan] = useState(null)
  const [hold, setHold] = useState('') // 'move', 'l' or 'r' while a pointer has it
  const glass = useRef(null)
  const lens = useRef(null)
  const grab = useRef(null)
  const live = useRef(null) // the span as last placed, for the handlers
  const snapped = useRef({ l: null, r: null }) // the mark each edge rests on, if any
  const [inView, setInView] = useState('')
  const [ends, setEnds] = useState({ l: 0, r: PHOTOS.length })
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

  // Where the lens is now: as placed, or as the stylesheet (or the hint,
  // part-way through) has it.
  const edges = () => {
    if (live.current) return live.current
    const width = glass.current?.clientWidth
    const el = lens.current
    if (!width || !el) return null
    return { l: el.offsetLeft / width, r: (el.offsetLeft + el.offsetWidth) / width }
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
      const width = sheet.clientWidth
      const el = lens.current
      if (nudged || touched.current || live.current || !width || !el) return
      const room = width - el.offsetWidth
      if (room <= 0) return
      nudged = true
      const by = Math.min(room / 2, LENS_NUDGE) / width
      const l = el.offsetLeft / width
      const r = (el.offsetLeft + el.offsetWidth) / width
      later(() => { setNudging(true); setSpan({ l: l - by, r: r - by }) }, 700)
      later(() => setSpan(null), 1150)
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

  // The photos change size with the page, and the gaps between them do not,
  // so an edge resting on a gap is put back on it when the row resizes. The
  // photos are watched as well as the sheet: they take their size from it a
  // moment later.
  useEffect(() => {
    const sheet = glass.current
    if (!sheet || typeof ResizeObserver === 'undefined') return undefined
    const watch = new ResizeObserver(() => {
      const width = sheet.clientWidth
      const el = lens.current
      if (!width || !el) return
      const { marks } = layoutOf(sheet)
      const now = live.current
      const rest = snapped.current
      const next = now
        ? { l: rest.l === null ? now.l : marks[rest.l], r: rest.r === null ? now.r : marks[rest.r] }
        : { l: el.offsetLeft / width, r: (el.offsetLeft + el.offsetWidth) / width }
      if (now && (next.l !== now.l || next.r !== now.r)) {
        live.current = next
        setSpan(next)
      }
      const l = nearestMark(marks, next.l)
      const r = nearestMark(marks, next.r)
      setEnds((was) => (was.l === l && was.r === r ? was : { l, r }))
    })
    watch.observe(sheet)
    sheet.parentElement.querySelectorAll('.about-photo').forEach((img) => watch.observe(img))
    return () => watch.disconnect()
  }, [])

  const height = size?.h
  const down = useMemo(() => height && lensMap("x2='0' y2='1'", (v) => `rgb(0,${v},0)`, rimStops(height, LENS_LIP.rim, LENS_LIP.bend)), [height])
  const bend = size && down && {
    down,
    rim: Math.min(0.5, LENS_RIM / size.w),
    // The filter measures in fractions of the lens; this is LENS_BEND either way.
    scale: (2 * LENS_BEND) / Math.sqrt((size.w * size.w + size.h * size.h) / 2),
  }

  // What the lens shows, for the sliders' spoken values: a photo counts when
  // its middle is under the lens.
  const say = (next) => {
    const { marks, mids } = layoutOf(glass.current)
    const names = PHOTOS.filter((photo, n) => mids[n] >= next.l && mids[n] <= next.r).map((photo) => photo.name)
    setInView(names.length ? `Showing ${names.join(', ')}` : '')
    setEnds({ l: nearestMark(marks, next.l), r: nearestMark(marks, next.r) })
  }
  // Put the lens somewhere. `rest` is the mark each edge rests on.
  const place = (next, rest = { l: null, r: null }) => {
    live.current = next
    snapped.current = rest
    setSpan(next)
    say(next)
  }
  // Slide the lens under the hand, keeping its width.
  const moveTo = (left, width) => {
    const l = clamp(left, 0, 1 - width)
    place({ l, r: l + width })
  }
  // The photos the lens holds: the mark it starts on and how many. An edge
  // that rests on no mark counts as on the nearest one.
  const held = (now, marks) => {
    const rest = snapped.current
    const l = rest.l ?? nearestMark(marks, now.l)
    const count = Math.max(1, (rest.r ?? nearestMark(marks, now.r)) - l)
    return { first: Math.min(l, marks.length - 1 - count), count }
  }
  // Put the lens over `count` whole photos, starting at a mark.
  const frame = (first, count, marks) => place({ l: marks[first], r: marks[first + count] }, { l: first, r: first + count })
  // The marks an edge may settle on: any that leave the lens wide enough.
  const openMarks = (side, now, marks) => {
    const least = LENS_MIN / glass.current.clientWidth - 1e-6
    return marks.map((mark, n) => n).filter((n) => (side === 'l' ? now.r - marks[n] >= least : marks[n] - now.l >= least))
  }
  const settle = (side, to, now, marks) => place({ ...now, [side]: marks[to] }, { ...snapped.current, [side]: to })

  const start = (kind) => (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const from = edges()
    const width = glass.current?.clientWidth
    if (!from || !width) return
    takeOver()
    e.currentTarget.setPointerCapture(e.pointerId)
    // How many photos the lens holds is read now: a slide unsettles its edges.
    grab.current = { kind, x: e.clientX, from, width, count: held(from, layoutOf(glass.current).marks).count, moved: false }
    setHold(kind)
  }
  const drag = (e) => {
    const pulled = grab.current
    if (!pulled) return
    const { from } = pulled
    const by = (e.clientX - pulled.x) / pulled.width
    const least = LENS_MIN / pulled.width
    pulled.moved = true
    if (pulled.kind === 'move') moveTo(from.l + by, from.r - from.l)
    else if (pulled.kind === 'l') place({ l: clamp(from.l + by, 0, from.r - least), r: from.r }, { ...snapped.current, l: null })
    else place({ l: from.l, r: clamp(from.r + by, from.l + least, 1) }, { ...snapped.current, r: null })
  }
  const release = () => {
    const pulled = grab.current
    if (!pulled) return
    grab.current = null
    setHold('')
    const now = live.current
    if (!pulled.moved || !now) return
    const { marks } = layoutOf(glass.current)
    // Let go of the lens and it settles over the nearest photos, as many as
    // it held.
    if (pulled.kind === 'move') {
      frame(runNear(marks, pulled.count, (now.l + now.r) / 2), pulled.count, marks)
      return
    }
    // Let go of an edge and it settles on the nearest mark.
    const open = openMarks(pulled.kind, now, marks)
    if (!open.length) return
    const to = open.reduce((best, n) => (Math.abs(marks[n] - now[pulled.kind]) < Math.abs(marks[best] - now[pulled.kind]) ? n : best))
    settle(pulled.kind, to, now, marks)
  }
  // On the lens, an arrow key slides it one photo along.
  const onKeyDown = (e) => {
    const steps = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -2, PageUp: 2, Home: -Infinity, End: Infinity }
    const now = edges()
    if (!(e.key in steps) || !now) return
    e.preventDefault()
    takeOver()
    const { marks } = layoutOf(glass.current)
    const { first, count } = held(now, marks)
    frame(clamp(first + steps[e.key], 0, marks.length - 1 - count), count, marks)
  }
  // On an edge, an arrow key moves it to the next mark that way.
  const onEdgeKey = (side) => (e) => {
    const back = e.key === 'ArrowLeft' || e.key === 'ArrowDown'
    const on = e.key === 'ArrowRight' || e.key === 'ArrowUp'
    const now = edges()
    if (!(back || on || e.key === 'Home' || e.key === 'End') || !now) return
    e.preventDefault()
    takeOver()
    const { marks } = layoutOf(glass.current)
    const open = openMarks(side, now, marks)
    const to = e.key === 'Home' ? open[0]
      : e.key === 'End' ? open[open.length - 1]
        : back ? [...open].reverse().find((n) => marks[n] < now[side] - 1e-4)
          : open.find((n) => marks[n] > now[side] + 1e-4)
    if (to !== undefined) settle(side, to, now, marks)
  }
  // A click on the frost brings the lens there: over the photos nearest the
  // click, as many as it held.
  const bringTo = (e) => {
    const now = edges()
    if (!now) return
    takeOver()
    const box = glass.current.getBoundingClientRect()
    const { marks } = layoutOf(glass.current)
    const { count } = held(now, marks)
    frame(runNear(marks, count, (e.clientX - box.left) / box.width), count, marks)
  }

  const room = span ? 1 - (span.r - span.l) : 1
  const at = span ? (room > 1e-4 ? span.l / room : 0) : 1
  const first = PHOTOS[clamp(ends.l, 0, PHOTOS.length - 1)]
  const last = PHOTOS[clamp(ends.r, 1, PHOTOS.length) - 1]
  const pull = { onPointerMove: drag, onPointerUp: release, onPointerCancel: release, onLostPointerCapture: release }

  return (
    <div className="about-photos" tabIndex={0} role="region" aria-label="Photos" style={{ '--ratios': PHOTOS.reduce((sum, photo) => sum + photo.w / photo.h, 0), '--gaps': PHOTOS.length - 1, '--first': PHOTOS[0].w / PHOTOS[0].h }}>
      {PHOTOS.map((photo) => (
        <img key={photo.src} className="about-photo" src={photo.src} alt={photo.alt} width={photo.w} height={photo.h} style={{ '--ar': photo.w / photo.h }} loading="lazy" decoding="async" />
      ))}
      <p className="about-note">{LENS_NOTE}</p>
      <div
        ref={glass}
        className={`about-glass${hold ? ' is-held' : ''}${hold === 'move' ? ' is-dragging' : ''}${nudging ? ' is-nudging' : ''}`}
        style={span ? { '--lens-left': `${span.l * 100}%`, '--lens-right': `${(1 - span.r) * 100}%` } : undefined}
      >
        {bend && (
          <svg className="about-lens-defs" aria-hidden="true" focusable="false">
            <defs>
              <filter id="about-lens-bend" primitiveUnits="objectBoundingBox" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
                <feFlood floodColor="rgb(128,0,0)" result="still" />
                <feImage href={RIM_LEFT} x="0" y="0" width={bend.rim} height="1" preserveAspectRatio="none" result="rimLeft" />
                <feImage href={RIM_RIGHT} x={1 - bend.rim} y="0" width={bend.rim} height="1" preserveAspectRatio="none" result="rimRight" />
                <feMerge result="across">
                  <feMergeNode in="still" />
                  <feMergeNode in="rimLeft" />
                  <feMergeNode in="rimRight" />
                </feMerge>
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
          className="about-lens-edge about-lens-edge-left"
          role="slider"
          tabIndex={0}
          aria-label="Lens left edge"
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={PHOTOS.length - 1}
          aria-valuenow={clamp(ends.l, 0, PHOTOS.length - 1)}
          aria-valuetext={`Starts at ${first.name}`}
          onPointerDown={start('l')}
          {...pull}
          onKeyDown={onEdgeKey('l')}
        />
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
          onPointerDown={start('move')}
          {...pull}
          onKeyDown={onKeyDown}
          onFocus={() => { const now = edges(); if (now) say(now) }}
        />
        <div
          className="about-lens-edge about-lens-edge-right"
          role="slider"
          tabIndex={0}
          aria-label="Lens right edge"
          aria-orientation="horizontal"
          aria-valuemin={1}
          aria-valuemax={PHOTOS.length}
          aria-valuenow={clamp(ends.r, 1, PHOTOS.length)}
          aria-valuetext={`Ends at ${last.name}`}
          onPointerDown={start('r')}
          {...pull}
          onKeyDown={onEdgeKey('r')}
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
