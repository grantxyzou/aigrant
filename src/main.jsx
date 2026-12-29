import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/react'
import './theme-tokens.css'
import App from './App.jsx'
import { startTracking } from './track.js'

// Visits, time on each page and clicks out, for /insights (src/track.js).
// <Analytics /> below is Vercel's own count, kept as a cross-check.
startTracking()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
    {/* Here, not in App: App returns early for case studies and stories, so a
        visitor who lands on one would otherwise never be counted. */}
    <Analytics />
    {/* Vercel Speed Insights: how fast pages load for real visitors. */}
    <SpeedInsights />
  </StrictMode>,
)
