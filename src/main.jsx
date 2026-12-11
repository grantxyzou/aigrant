import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { injectSpeedInsights } from '@vercel/speed-insights'
import App from './App.jsx'
import { startTracking } from './track.js'

// Visits, time on each page and clicks out, for /insights (src/track.js).
// <Analytics /> below is Vercel's own count, kept as a cross-check.
startTracking()

// Speed Insights for performance monitoring
injectSpeedInsights()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    {/* Here, not in App: App returns early for case studies and stories, so a
        visitor who lands on one would otherwise never be counted. */}
    <Analytics />
  </StrictMode>,
)
