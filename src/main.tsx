import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import '@mantine/core/styles.layer.css'
import './app/theme/tokens.css'
import './app/theme/globals.css'
import { startPwaUpdates } from './app/pwa'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

startPwaUpdates()
