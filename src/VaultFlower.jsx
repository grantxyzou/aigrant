import { useEffect, useRef, useState } from 'react'

// The LLM vault as a drawing (Grant's canvas, 2026-12-02): a sunflower of
// notes, gold concepts among pale AI articles, laid out at the golden angle,
// over faint rings for HUMAN, AGENTS.md, COMMANDS · SKILLS and MODEL DEFAULTS.
// It is a motion teaser, not a diagram to study.
//
// The drawing carries its own motion rules (src/assets/vault-flower.svg):
// on desktop it is still until pointed at, then it breathes; on a phone it
// grows note by note as it scrolls into view, then stops; with reduced motion
// it is the finished flower, still. Those rules need the SVG inline in the
// page (an <img> can't see hover or scroll), so it is inlined here.
//
// It is ~120 KB of markup (13 KB compressed), so it loads only as it nears
// the screen, in its own file. The card holds its place meanwhile.
export default function VaultFlower() {
  const ref = useRef(null)
  const [svg, setSvg] = useState(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    const load = () => import('./assets/vault-flower.svg?raw').then((m) => { if (live) setSvg(m.default) })
    if (!('IntersectionObserver' in window)) { load(); return () => { live = false } }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load() }
    }, { rootMargin: '600px 0px' })
    io.observe(el)
    return () => { live = false; io.disconnect() }
  }, [])

  return (
    <div className="vault-card">
      <div
        ref={ref}
        className="vault-flower"
        // Our own static file, bundled with the site: no visitor input.
        dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
        aria-busy={!svg}
      />
    </div>
  )
}
