import './CaseVisuals.css'
import { useEffect, useRef, useState } from 'react'
import { copilotParti, profitWaterfall } from './caseVisualsMarkup'

// The live pictures on the case study pages, ported from Grant's proposal
// board (Proposal-Highlights, 2026-12). Each is drawn at the board's own size
// (the 760px column) and scaled down to fit a narrower screen, so every card,
// pill and bar keeps its place. Asked for less motion, each one rests on its
// first frame.

// Scales a fixed-size drawing to the width it is given.
function Fit({ width, height, className, label, children }) {
  const box = useRef(null)
  useEffect(() => {
    const el = box.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(([entry]) => {
      el.style.setProperty('--fit', String(Math.min(1, entry.contentRect.width / width)))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={box} className={`cv-fit ${className}`} style={{ aspectRatio: `${width} / ${height}` }} role="img" aria-label={label}>
      <div className="cv-fit-in" style={{ width, height }}>{children}</div>
    </div>
  )
}

// Storage Mover: Get started. The portal page stays still; its step cards
// take turns, 3 seconds each, and the portal's pill lights for the card on show.
const GS_PILLS = [
  ['On-premises appliance', 7, 173],
  ['Source', 188, 76],
  ['Target', 272, 72],
  ['Project', 352, 76],
  ['Migration job', 436, 117],
]
const GS_CARDS = [
  ['/work/storage-mover/gs-1.webp', 528],
  ['/work/storage-mover/gs-2.webp', 258],
  ['/work/storage-mover/gs-3.webp', 257],
  ['/work/storage-mover/gs-4.webp', 263],
  ['/work/storage-mover/gs-5.webp', 257],
]
const delay = (i, start) => `${(start + i * 3).toFixed(2)}s`

function GetStarted() {
  return (
    <Fit width={760} height={442} className="gs" label="Azure Storage Mover’s Get started page, showing its five step cards one at a time, in order: On-premises appliance, Source, Target, Project, Migration job">
      <img className="gs-frame" src="/work/storage-mover/get-started.webp" alt="" />
      <div className="gs-pillwrap" aria-hidden="true">
        <div className="gs-blank" />
        <div className="gs-pills">
          {GS_PILLS.map(([name, left, width], i) => (
            <span key={name} className="gs-pill" style={{ left, width, '--d': delay(i, -0.45) }}>{name}<i>{name}</i></span>
          ))}
        </div>
      </div>
      {GS_CARDS.map(([src, h], i) => (
        <div key={src} className="gs-paper" style={{ '--d': delay(i, -0.6), height: h }}>
          <img style={{ height: h }} src={src} alt="" loading="lazy" />
        </div>
      ))}
    </Fit>
  )
}

// Storage Mover: the prerequisite card changes with the source. The newer
// portal shell stays still; Key Vault's pill stays lit for both of its cards.
const PQ_PILLS = [
  ['On-premises appliance', -0.45],
  ['Key Vault', 2.55, 'kv'],
  ['Multicloud connector', 8.55],
  ['Private network', 11.55],
]
const PQ_CARDS = ['pq-onprem', 'pq-kv-smb', 'pq-kv-hmac', 'pq-arc', 'pq-pnet']

function Prerequisites() {
  return (
    <Fit width={760} height={602} className="pq" label="Azure Storage Mover’s Get started page in the newer portal shell, showing its prerequisite cards one at a time: register an on-premises appliance, store SMB credentials in Key Vault, store S3 (HMAC) credentials in Key Vault, create a multicloud connector for AWS, and configure private network access">
      <div className="pq-in">
        <img className="pq-frame" src="/work/storage-mover/pq-shell.webp" alt="" />
        <div className="pq-pills" aria-hidden="true">
          {PQ_PILLS.map(([name, d, kind]) => (
            <span key={name} className={`pq-pill${kind ? ` ${kind}` : ''}`} style={{ '--d': `${d}s` }}>{name}<i>{name}</i></span>
          ))}
        </div>
        <div className="pq-stage">
          {PQ_CARDS.map((name, i) => (
            <div key={name} className="pq-paper" style={{ '--d': delay(i, -0.6) }}>
              <img src={`/work/storage-mover/${name}.webp`} alt="" loading="lazy" />
            </div>
          ))}
        </div>
      </div>
    </Fit>
  )
}

// Cost Management: the parti and process, drawn as shapes.
function CopilotParti() {
  return <div className="cv-svg" dangerouslySetInnerHTML={{ __html: copilotParti }} />
}

// Advertising Analytics: the profit waterfall, drawn live. On a wide screen a
// click grows it in place to its full size; a second click shrinks it.
function ProfitWaterfall() {
  return (
    <label className="wf-zoom">
      <input type="checkbox" aria-label="Zoom the company profit chart" />
      <div className="wf" dangerouslySetInnerHTML={{ __html: profitWaterfall }} />
    </label>
  )
}

const VISUALS = {
  'get-started': GetStarted,
  prerequisites: Prerequisites,
  'copilot-parti': CopilotParti,
  'profit-waterfall': ProfitWaterfall,
}

// Pause and play for anything that loops (WCAG 2.2.2: what moves on its own
// for more than five seconds can be stopped). Shared with the BPM phone video.
export function PauseButton({ playing, onToggle, what, className = '' }) {
  return (
    <button type="button" className={`media-pause ${className}`} onClick={onToggle} aria-label={`${playing ? 'Pause' : 'Play'} ${what}`}>
      <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" focusable="false">
        {playing
          ? <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" fill="currentColor" />
          : <path d="M4.5 2.2v11.6L13.5 8z" fill="currentColor" />}
      </svg>
    </button>
  )
}

// The pictures that loop, and so get a pause button.
const LOOPING = new Set(['get-started', 'prerequisites', 'profit-waterfall'])

export default function CaseVisual({ name, caption }) {
  const [paused, setPaused] = useState(false)
  const Visual = VISUALS[name]
  if (!Visual) return null
  const loops = LOOPING.has(name)
  return (
    <figure className={`cv${loops ? ' cv-loops' : ''}${paused ? ' is-paused' : ''}`}>
      <Visual />
      {loops && <PauseButton playing={!paused} onToggle={() => setPaused(!paused)} what="the animation" className="cv-pause" />}
      {caption && <figcaption className="cv-caption">{caption}</figcaption>}
    </figure>
  )
}
