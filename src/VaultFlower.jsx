import { useEffect, useRef, useState } from 'react'

// The LLM vault as a drawing (Grant's canvas, 2026-12-02): a sunflower of
// notes, gold concepts among pale AI articles, laid out at the golden angle,
// over faint rings for HUMAN, AGENTS.md, COMMANDS · SKILLS and MODEL DEFAULTS.
// It is a motion teaser, not a diagram to study.
//
// The drawing carries its own motion rules (src/assets/vault-flower.svg):
// on desktop it is still until pointed at, then it breathes. On a phone it
// waits until it is on screen and the scrolling has stopped, then grows note
// by note and stays still (Grant, 2026-12-02: "start after the scrolling
// stopped or slowed down"; tied to the scroll itself it went by unnoticed).
// With reduced motion it is the finished flower, still. Those rules need the
// SVG inline in the page (an <img> can't see hover), so it is inlined here.
//
// It is ~120 KB of markup (13 KB compressed), so it loads only as it nears
// the screen, in its own file. The card holds its place meanwhile.
const TOUCH = '(hover: none), (pointer: coarse)'
const STILL = '(prefers-reduced-motion: reduce)'
const SETTLE_MS = 180 // no scrolling for this long counts as stopped
const SLOW = 0.25 // px per ms: scrolling slower than this counts as slowed down

export default function VaultFlower() {
  const ref = useRef(null)
  const [svg, setSvg] = useState(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    // Put in once, by hand: React re-applying it on a re-render would replace
    // the drawing and lose the phone's play state.
    const load = () => import('./assets/vault-flower.svg?raw').then((m) => {
      if (!live) return
      el.innerHTML = m.default
      setSvg(true)
    })
    if (!('IntersectionObserver' in window)) { load(); return () => { live = false } }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load() }
    }, { rootMargin: '600px 0px' })
    io.observe(el)
    return () => { live = false; io.disconnect() }
  }, [])

  // Phone: play the growth once, when the flower is mostly on screen and
  // the page has stopped scrolling.
  useEffect(() => {
    const host = ref.current
    const root = host?.querySelector('svg.ov-root')
    if (!root || !window.matchMedia(TOUCH).matches || window.matchMedia(STILL).matches) return
    if (!('IntersectionObserver' in window)) return
    root.classList.add('ov-wait')
    let visible = false
    let timer = 0
    const play = () => {
      if (!visible) return
      root.classList.replace('ov-wait', 'ov-play')
      cleanup()
    }
    let lastY = window.scrollY
    let lastT = performance.now()
    const settle = () => {
      clearTimeout(timer)
      const now = performance.now()
      const speed = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastT)
      lastY = window.scrollY
      lastT = now
      // Slowed right down over the flower: start now. Otherwise, once the
      // scrolling stops.
      if (visible && speed > 0 && speed < SLOW) play()
      else timer = setTimeout(play, SETTLE_MS)
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.intersectionRatio >= 0.6
      if (visible) settle()
    }, { threshold: [0, 0.6, 1] })
    io.observe(host)
    window.addEventListener('scroll', settle, { passive: true })
    function cleanup() {
      clearTimeout(timer)
      io.disconnect()
      window.removeEventListener('scroll', settle)
    }
    return cleanup
  }, [svg])

  return (
    <div className="vault-card">
      <div
        ref={ref}
        className="vault-flower"
        // Filled with our own static file (above), bundled with the site.
        aria-busy={!svg}
      />
    </div>
  )
}
