// The API is served beside the page, in production and under `npx vercel dev`.
export const API_URL = '/api/ask'
export const STORY_URL = '/api/story'

// AI-written stories (/story/<slug>) are switched off (Grant, 2026-12-04:
// "The feature is not mature enough"). Off, the chat shows no story button,
// a /story/ address opens the case study instead, and /api/story writes
// nothing. To bring them back: set this to true and delete the /story/
// redirect in vercel.json.
export const STORIES_ENABLED = false
export const BPM_STATS_URL = '/api/bpm-stats'
export const GITHUB_ACTIVITY_URL = '/api/github-activity'

// Where every "get in touch", "details on request" and chat hand-off goes.
export const CONTACT_EMAIL = 'grantxyzou@gmail.com'

// Every "Get in touch" opens the visitor's mail app with this one general
// subject, whatever page it is on (Grant, 2026-12-02: "subject line more
// generic").
export const CONTACT_SUBJECT = 'Hello from grantzou.com'
export const CONTACT_HREF = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(CONTACT_SUBJECT)}`
