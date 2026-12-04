import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import App from './App.jsx'
import { trackLinkClicks } from './track.js'

// Clicks out of the site (src/track.js); page views are <Analytics />.
trackLinkClicks()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    {/* Here, not in App: App returns early for case studies and stories, so a
        visitor who lands on one would otherwise never be counted. */}
    <Analytics />
  </StrictMode>,
)
