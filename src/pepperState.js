import { useEffect, useRef, useState } from 'react'

// The data and state behind Pepper's stickers; the pieces you see are in
// pepper.jsx.

export const STICKERS = [
  { id: 'stare', w: 220, h: 360, alt: 'Pepper staring', where: 'Home' },
  { id: 'desk-nap', w: 360, h: 204, alt: 'Pepper asleep on a desk', where: 'Storage Mover' },
  { id: 'toy', w: 360, h: 235, alt: 'Pepper upside down with a toy', where: 'Azure Files' },
  { id: 'grumpy', w: 294, h: 360, alt: 'Pepper looking grumpy', where: 'Cost Management' },
  { id: 'lick', w: 360, h: 189, alt: 'Pepper licking a paw', where: 'Advertising Analytics' },
  { id: 'lounge', w: 360, h: 278, alt: 'Pepper lounging by a couch', where: 'BPM' },
  { id: 'sun-nap', w: 360, h: 222, alt: 'Pepper napping in the sun', where: 'Sit still for 30 seconds' },
  { id: 'held', w: 336, h: 360, alt: 'Pepper being held', where: 'Ask about him' },
  { id: 'hug', w: 313, h: 360, alt: 'Pepper in a hug', where: 'Click my name five times' },
  { id: 'loaf', w: 360, h: 212, alt: 'Pepper as a loaf', where: 'A page that doesn’t exist' },
]
export const BY_ID = Object.fromEntries(STICKERS.map((s) => [s.id, s]))
export const src = (id) => `/pepper/${id}.webp`

// Which sticker each case study hides, and whether he lies on the line above
// "More of what I do" or peeks over it.
export const CASE_PEPPER = {
  'azure-storage-mover-s3': { id: 'desk-nap', pose: 'lie' },
  'azure-files': { id: 'toy', pose: 'lie' },
  'microsoft-cost-management': { id: 'grumpy', pose: 'peek' },
  'advertising-analytics': { id: 'lick', pose: 'lie' },
  bpm: { id: 'lounge', pose: 'lie' },
}

// What was found, in this browser. Storage can be missing (a private window),
// so a copy in memory keeps the hunt working for the visit.
const KEY = 'pepper-found'
export const FOUND_EVENT = 'pepper:found'
let memory = null
const readFound = () => {
  if (memory) return memory
  try { memory = JSON.parse(localStorage.getItem(KEY)) || [] } catch { memory = [] }
  if (!Array.isArray(memory)) memory = []
  return memory
}
export const findPepper = (id) => {
  const found = readFound()
  if (found.includes(id)) return false
  memory = [...found, id]
  try { localStorage.setItem(KEY, JSON.stringify(memory)) } catch { /* the memory copy holds it */ }
  window.dispatchEvent(new CustomEvent(FOUND_EVENT, { detail: { id, count: memory.length } }))
  return true
}
export const useFound = () => {
  const [found, setFound] = useState(readFound)
  useEffect(() => {
    const sync = () => setFound(readFound())
    const fromOtherTab = (e) => { if (e.key === KEY) { memory = null; sync() } }
    window.addEventListener(FOUND_EVENT, sync)
    window.addEventListener('storage', fromOtherTab)
    return () => { window.removeEventListener(FOUND_EVENT, sync); window.removeEventListener('storage', fromOtherTab) }
  }, [])
  return found
}

// Grant's name: five quick clicks and a sticker slaps where you clicked; keep
// clicking for more. Click a slapped sticker to peel it off. The first slap
// is the "hug" sticker, and it counts.
export function useNameSlap() {
  const [slaps, setSlaps] = useState([])
  const clicks = useRef({ n: 0, at: 0 })
  const onClick = (e) => {
    const now = performance.now()
    const c = clicks.current
    c.n = now - c.at < 700 ? c.n + 1 : 1
    c.at = now
    if (c.n < 5) return
    const first = slaps.length === 0
    const id = first ? 'hug' : STICKERS[Math.floor(Math.random() * STICKERS.length)].id
    if (first) findPepper('hug')
    const slap = { key: `${now}`, id, x: e.pageX, y: e.pageY, turn: Math.round(Math.random() * 24 - 12) }
    setSlaps((all) => [...all, slap].slice(-24))
  }
  const peel = (key) => setSlaps((all) => all.filter((s) => s.key !== key))
  return { slaps, onClick, peel }
}

// The chat: a question about Pepper (or a cat) is answered here, with a
// sticker, and never goes to the model.
const ABOUT_PEPPER = /\b(pepper|cats?|kitty|kitten)\b/i
export const pepperAnswer = (text) => {
  if (!ABOUT_PEPPER.test(text)) return null
  findPepper('held')
  return {
    role: 'assistant',
    plain: true,
    pepper: 'held',
    content: 'That’s Pepper, Grant’s cat. He naps on Grant’s desk while Grant works, and he’s hiding all over this site: ten stickers in all.',
  }
}
