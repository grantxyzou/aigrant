// Small pieces shared by Home and About: a link with a frosted tooltip, a
// social link, the email's copy button, and written copy made of pieces.
import { useState, useEffect, useRef } from 'react'
import { FaRegCopy, FaCheck } from 'react-icons/fa'
import { CONTACT_EMAIL } from './config'

export const TooltipLink = ({ href, tooltip, external, linkClass, onClick, children }) => (
  <span className="tooltip-link-wrapper">
    {href ? (
      <a
        href={href}
        className={`dotted-link${linkClass ? ` ${linkClass}` : ''}`}
        onClick={onClick}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        {children}
      </a>
    ) : (
      <span className={`dotted-link${linkClass ? ` ${linkClass}` : ''}`}>{children}</span>
    )}
    <span className="tooltip-glass" aria-hidden="true">{tooltip}</span>
  </span>
)

// An icon and a handle. `trailing` is drawn at the row's far end (LinkedIn's
// arrow, which says it leaves the site).
export const SocialChip = ({ label, href, name, Icon, trailing }) => (
  <a
    href={href}
    className="social-chip"
    aria-label={`${name}: ${label}${trailing ? ' (opens in a new tab)' : ''}`}
    {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
  >
    <Icon className="social-chip-icon" aria-hidden="true" />
    <span className="social-chip-label">{label}</span>
    {trailing && <span className="social-chip-end" aria-hidden="true">{trailing}</span>}
  </a>
)

// The arrow that marks a link out of the site.
export const OutArrow = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" /></svg>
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
