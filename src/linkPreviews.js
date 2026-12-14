// The product image a link shows on hover (PreviewLink in links.jsx). A link
// to a case study (/work/<slug>, on this site or as the full address the
// resume PDF needs) previews that product; anything else has no card.
// The images are crops made for the card, in public/work/previews, at twice
// the card's width. Storage Mover's is zoomed in to the migration plan: the
// whole portal at the card's size was too small to read (Grant, 2026-12-14).
import { caseStudies } from './caseStudies'

const SIZES = {
  'azure-storage-mover-s3': [720, 450],
  'azure-files': [720, 250],
  'microsoft-cost-management': [720, 291],
  'advertising-analytics': [720, 450],
  bpm: [720, 450],
}

export const previewFor = (href) => {
  let path
  try { path = new URL(href, 'https://www.grantzou.com').pathname } catch { return null }
  const slug = path.match(/^\/work\/([^/]+)/)?.[1]
  const cs = slug && caseStudies[slug]
  if (!cs || !SIZES[slug]) return null
  const [width, height] = SIZES[slug]
  return { src: `/work/previews/${slug}.webp`, width, height, title: cs.navLabel || cs.title, subtitle: cs.subtitle }
}
