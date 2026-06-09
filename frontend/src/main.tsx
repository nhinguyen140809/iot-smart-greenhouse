import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import LeafyGreenProvider from '@leafygreen-ui/leafygreen-provider'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import App from './App.tsx'
import './styles/global.css'

function LGBridge({ children }: { children: React.ReactNode }) {
  const { isDark } = useTheme()
  return <LeafyGreenProvider darkMode={isDark}>{children}</LeafyGreenProvider>
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LGBridge>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </LGBridge>
    </ThemeProvider>
  </StrictMode>,
)
