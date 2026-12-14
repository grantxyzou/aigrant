// The product image a link shows on hover (PreviewLink in links.jsx). A link
// to a case study (/work/<slug>, on this site or as the full address the
// resume PDF needs) previews that product; anything else has no card.
// The images are small crops made for the card, in public/work/previews.
import { caseStudies } from './caseStudies'

const SIZES = {
  'azure-storage-mover-s3': [560, 350],
  'azure-files': [560, 194],
  'microsoft-cost-management': [560, 226],
  'advertising-analytics': [560, 350],
  bpm: [560, 350],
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
