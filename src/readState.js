// How far this visitor has read each case study, kept in their own browser
// only (localStorage): nothing is sent anywhere, and a private window or
// blocked storage simply shows nothing as started. Each case study keeps the
// furthest point reached, from 0 to 1; 1 means its end came into view.
const KEY = 'gz-progress'

export const readProgress = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '{}')
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {}
  } catch {
    return {}
  }
}

export const saveProgress = (slug, fraction) => {
  try {
    const all = readProgress()
    const next = Math.min(1, Math.max(0, fraction))
    if ((all[slug] || 0) >= next) return
    all[slug] = Math.round(next * 100) / 100
    localStorage.setItem(KEY, JSON.stringify(all))
  } catch { /* storage unavailable: nothing kept */ }
}
