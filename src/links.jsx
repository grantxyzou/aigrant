// Small pieces shared by Home and About: a link with a product preview, a
// social link, the email's copy button, and written copy made of pieces.
import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { FaRegCopy, FaCheck } from 'react-icons/fa'
import { CONTACT_EMAIL } from './config'

// A link in a sentence: yellow, with a dotted underline. When it leads to a
// product (a case study, or BPM's site), pointing at it opens a glass card to
// its right with the product's picture; the card flips to the left where the
// right has no room. Hover and keyboard focus only: a touch goes straight to
// the link. The card sits on <body> so no parent's overflow or transform can
// clip or move it.
const CARD_W = 360
const EDGE = 16

// The out-of-site arrow: a link that leaves this site says so before it is
// pressed, beside its text and on its preview card.
const OutArrow = () => (
  <svg className="link-out" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
    <path d="M4 2.5h5.5V8M9.5 2.5 2.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const canHover = () => typeof window !== 'undefined' && window.matchMedia?.('(hover: hover) and (pointer: fine)').matches

// A preview may carry a second picture for the light theme (preview.light).
const pictureFor = (preview) =>
  (preview.light && document.documentElement.dataset.theme === 'light' ? preview.light : preview)

export const PreviewLink = ({ href, preview, external, onClick, className = '', children }) => {
  const ref = useRef(null)
  const [card, setCard] = useState(null) // { left, top, side, pic }
  const [open, setOpen] = useState(false)

  // Fetch the picture before the first hover, so the card opens whole.
  useEffect(() => {
    if (!preview || !canHover()) return
    const img = new Image()
    img.src = pictureFor(preview).src
  }, [preview])

  // A fixed card would drift from its link on scroll, so scrolling closes it.
  useEffect(() => {
    if (!card) return
    const close = () => { setOpen(false); setCard(null) }
    window.addEventListener('scroll', close, { passive: true, capture: true })
    window.addEventListener('resize', close)
    return () => {
      window.removeEventListener('scroll', close, { capture: true })
      window.removeEventListener('resize', close)
    }
  }, [card])

  useEffect(() => {
    if (!card) return
    const id = requestAnimationFrame(() => setOpen(true))
    return () => cancelAnimationFrame(id)
  }, [card])

  const show = (e) => {
    if (!preview || !canHover() || !ref.current) return
    const rects = [...ref.current.getClientRects()]
    if (!rects.length) return
    // A link that wraps has a box per line: use the line the pointer is on.
    const line = (e?.clientY != null && rects.find((r) => e.clientY >= r.top && e.clientY <= r.bottom)) || rects[rects.length - 1]
    let left = line.right + 12
    let side = 'right'
    if (left + CARD_W > window.innerWidth - EDGE) {
      left = line.left - 12 - CARD_W
      side = 'left'
    }
    left = Math.max(EDGE, left)
    const pic = pictureFor(preview)
    const half = (CARD_W * (pic.height / pic.width) + 70) / 2
    const top = Math.min(Math.max(line.top + line.height / 2, EDGE + half), window.innerHeight - EDGE - half)
    setCard({ left, top, side, pic })
  }
  const hide = () => { setOpen(false); setCard(null) }

  return (
    <>
      <a
        ref={ref}
        href={href}
        className={`link-dotted${className ? ` ${className}` : ''}`}
        onClick={(e) => { hide(); onClick?.(e) }}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={(e) => { if (e.target.matches(':focus-visible')) show() }}
        onBlur={hide}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        {children}
        {external && <OutArrow />}
        {external && <span className="visually-hidden"> (opens in a new tab)</span>}
      </a>
      {card && createPortal(
        <span
          className={`link-card link-card-${card.side}${open ? ' is-open' : ''}`}
          style={{ left: card.left, top: card.top, width: CARD_W }}
          aria-hidden="true"
        >
          <img src={card.pic.src} width={card.pic.width} height={card.pic.height} alt="" />
          <span className="link-card-title">{preview.title}{external && <OutArrow />}</span>
          {preview.subtitle && <span className="link-card-sub">{preview.subtitle}</span>}
        </span>,
        document.body,
      )}
    </>
  )
}

// An icon and a handle.
export const SocialChip = ({ label, href, name, Icon }) => (
  <a
    href={href}
    className="social-chip"
    aria-label={`${name}: ${label}${href.startsWith('http') ? ' (opens in a new tab)' : ''}`}
    {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
  >
    <Icon className="social-chip-icon" aria-hidden="true" />
    <span className="social-chip-label">{label}</span>
  </a>
)


// Puts the address on the clipboard. The older execCommand route covers
// browsers (and non-https previews) without the async clipboard.
const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    let ok = false
    try { ok = document.execCommand('copy') } catch { ok = false }
    area.remove()
    return ok
  }
}

// Many people, on work laptops especially, have no mail app set up, so a
// mailto link opens nothing useful: this copies the address instead.
export const CopyEmail = () => {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    if (!(await copyText(CONTACT_EMAIL))) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button
      type="button"
      className={`copy-email${copied ? ' copied' : ''}`}
      onClick={copy}
      aria-label={copied ? 'Email address copied' : 'Copy email address'}
      title={copied ? 'Copied' : 'Copy email'}
    >
      {copied ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
      <span className="copy-email-note" aria-live="polite">{copied ? 'Copied' : ''}</span>
    </button>
  )
}

// A piece of written copy: plain text, or { text, href } linking to a page on
// this site (handled in place, like every other link here).
export const Pieces = ({ pieces, onNavigate, renderLink }) => pieces.map((piece, k) => (
  typeof piece === 'string' ? piece : (renderLink ? renderLink(piece, k) : (
    <a key={k} href={piece.href} onClick={(e) => { e.preventDefault(); onNavigate(piece.href) }}>{piece.text}</a>
  ))
))
