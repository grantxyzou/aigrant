import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { STICKERS, BY_ID, FOUND_EVENT, src, findPepper, useFound } from './pepperState'
import './pepper.css'

// Pepper, Grant's cat, hidden around the site as ten stickers (Grant,
// 2026-12-14: "crop trace my cat pepper into stickers and then lets make them
// into easter eggs", then "I like all 5 of the idea"). Five ways to meet him:
//   1. A hunt: a sticker on Home and on each case study; click one and it
//      peels off into the sticker book (About, once you have one).
//   2. Nap mode: leave the page alone for 30 seconds and he naps at the bottom.
//   3. Click Grant's name five times and stickers slap where you click.
//   4. Ask the chat about him.
//   5. A page that does not exist has him sitting on it.
// Each way gives one of the ten. What you found is kept in this browser only.

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const Sticker = ({ id, className = '', ...rest }) => {
  const s = BY_ID[id]
  return <img className={`pepper-img ${className}`} src={src(id)} width={s.w} height={s.h} alt="" draggable="false" {...rest} />
}

// A hidden sticker. `pose` is "lie" (whole, lying on a line) or "peek" (the top
// of him showing over an edge). Once found he is gone: peeled into the book.
// `stay` keeps him after he is found (the 404 page is his).
export function PepperSpot({ id, pose = 'lie', stay = false, className = '' }) {
  const found = useFound()
  const [peeling, setPeeling] = useState(false)
  const has = found.includes(id)
  if (has && !stay && !peeling) return null
  const pick = () => {
    if (has) return
    if (reduceMotion()) { findPepper(id); return }
    setPeeling(true)
    setTimeout(() => { findPepper(id); setPeeling(false) }, 460)
  }
  const s = BY_ID[id]
  return (
    <span className={`pepper-spot pepper-${pose}${peeling ? ' is-peeling' : ''} ${className}`}>
      {has && !peeling
        ? <Sticker id={id} />
        : (
          <button type="button" className="pepper-pick" onClick={pick} aria-label={`${s.alt}, a hidden sticker. Pick it up`}>
            <Sticker id={id} />
          </button>
        )}
    </span>
  )
}

// The note that says what you found, over everything, for a moment.
function PepperToast() {
  const [note, setNote] = useState(null)
  useEffect(() => {
    let timer
    const onFound = (e) => {
      const { id, count } = e.detail
      const all = count >= STICKERS.length
      setNote({
        id,
        all,
        key: Date.now(),
        text: all ? `All ${STICKERS.length} found. Pepper is proud of you.` : `You found Pepper · ${count} of ${STICKERS.length}`,
        hint: all ? null : count === 1 ? 'Your sticker book is on the About page' : null,
      })
      clearTimeout(timer)
      timer = setTimeout(() => setNote(null), all ? 5200 : 3400)
    }
    window.addEventListener(FOUND_EVENT, onFound)
    return () => { window.removeEventListener(FOUND_EVENT, onFound); clearTimeout(timer) }
  }, [])
  return (
    <div className="pepper-toast-slot" aria-live="polite">
      {note && (
        <div key={note.key} className="pepper-toast" style={{ animationDuration: note.all ? '5.2s' : '3.4s' }}>
          <Sticker id={note.id} className="pepper-toast-img" />
          <span>
            <span className="pepper-toast-text">{note.text}</span>
            {note.hint && <span className="pepper-toast-hint">{note.hint}</span>}
          </span>
        </div>
      )}
    </div>
  )
}

// Nap mode: 30 quiet seconds and he slides up from the bottom edge for a nap.
// Scrolling or typing wakes him and he ducks away; moving the mouse doesn't,
// so he can be picked up.
const NAP_AFTER = 30000
function PepperNap() {
  const [up, setUp] = useState(false)
  useEffect(() => {
    let timer = 0
    let isUp = false
    const sleepSoon = () => {
      clearTimeout(timer)
      timer = setTimeout(() => { isUp = true; setUp(true) }, NAP_AFTER)
    }
    // A touch or a key on Pepper himself is someone picking him up.
    const onHim = (e) => e.target instanceof Element && e.target.closest('.pepper-nap')
    const wake = (e) => {
      if (onHim(e)) return
      if (isUp) { isUp = false; setUp(false) }
      sleepSoon()
    }
    const stir = () => { if (!isUp) sleepSoon() }
    const events = ['scroll', 'keydown', 'wheel', 'touchstart']
    events.forEach((ev) => window.addEventListener(ev, wake, { passive: true }))
    window.addEventListener('pointermove', stir, { passive: true })
    sleepSoon()
    return () => {
      clearTimeout(timer)
      events.forEach((ev) => window.removeEventListener(ev, wake))
      window.removeEventListener('pointermove', stir)
    }
  }, [])
  return (
    <div className={`pepper-nap${up ? ' is-up' : ''}`} aria-hidden={!up} inert={!up}>
      <PepperSpot id="sun-nap" stay />
    </div>
  )
}

// Every page carries the note and the nap.
export function PepperLayer() {
  return (
    <>
      <PepperNap />
      <PepperToast />
    </>
  )
}

// The stickers slapped by clicking the name (useNameSlap in pepperState.js).
export function PepperSlaps({ slaps, peel }) {
  if (slaps.length === 0) return null
  return createPortal(
    <div className="pepper-slaps" aria-hidden="true">
      {slaps.map((s) => (
        <img
          key={s.key}
          className="pepper-slap"
          src={src(s.id)}
          alt=""
          draggable="false"
          style={{ left: s.x, top: s.y, '--turn': `${s.turn}deg` }}
          onClick={() => peel(s.key)}
        />
      ))}
    </div>,
    document.body,
  )
}

export const PepperInChat = ({ id }) => <Sticker id={id} className="pepper-chat" />

// The sticker book, on About, once at least one is found: what you have, and
// for the rest a silhouette and where to look.
export function PepperBook() {
  const found = useFound()
  if (found.length === 0) return null
  return (
    <section className="about-section pepper-book" aria-labelledby="pepper-book">
      <h2 className="about-label" id="pepper-book">Pepper’s sticker book · {found.length} of {STICKERS.length}</h2>
      <ul className="pepper-book-grid">
        {STICKERS.map((s) => {
          const has = found.includes(s.id)
          return (
            <li key={s.id} className={`pepper-book-slot${has ? ' is-found' : ''}`}>
              <Sticker id={s.id} alt={has ? s.alt : ''} />
              <span className="pepper-book-where">{has ? s.alt.replace('Pepper ', '') : s.where}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
