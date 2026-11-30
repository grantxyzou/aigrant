export const API_URL = import.meta.env.DEV
  ? 'http://localhost:7071/api/ask'
  : '/api/ask'

export const STORY_URL = import.meta.env.DEV
  ? 'http://localhost:7071/api/story'
  : '/api/story'

export const BPM_STATS_URL = import.meta.env.DEV
  ? 'http://localhost:7071/api/bpm-stats'
  : '/api/bpm-stats'

// Where every "get in touch", "details on request" and chat hand-off goes.
export const CONTACT_EMAIL = 'grantxyzou@gmail.com'
