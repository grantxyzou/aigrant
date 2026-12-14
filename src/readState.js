// Which case studies this visitor has read to the end, kept in their own
// browser only (localStorage): nothing is sent anywhere, and a private window
// or blocked storage simply shows nothing as read.
const KEY = 'gz-read'

export const readSlugs = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || '[]')
    return new Set(Array.isArray(list) ? list : [])
  } catch {
    return new Set()
  }
}

export const markRead = (slug) => {
  try {
    const read = readSlugs()
    if (read.has(slug)) return
    read.add(slug)
    localStorage.setItem(KEY, JSON.stringify([...read]))
  } catch { /* storage unavailable: nothing kept */ }
}
