import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { AppProvider } from './context/AppContext.tsx'
import { GamificationProvider } from './context/GamificationContext.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProvider>
      <GamificationProvider>
        <App />
      </GamificationProvider>
    </AppProvider>
  </StrictMode>,
)
