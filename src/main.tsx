import { Analytics } from '@vercel/analytics/react'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Dev only: open http://localhost:5173/?reset to wipe saved progress and replay today's over.
if (import.meta.env.DEV && new URLSearchParams(location.search).has('reset')) {
  localStorage.clear()
  history.replaceState(null, '', location.pathname)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>,
)
