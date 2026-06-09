import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import LeafyGreenProvider from '@leafygreen-ui/leafygreen-provider'
import { ThemeToggleContext } from './theme'

/*
 * Dark mode lives in LeafyGreenProvider — it is the single source of truth.
 * Components read the current mode with LeafyGreen's `useDarkMode()` hook;
 * this provider only owns the toggle + persistence and keeps the `.theme-dark`
 * class on <html> in sync so the Tailwind semantic tokens (bg-surface-primary,
 * text-content-primary, border-edge-secondary) resolve to the right palette.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('theme') === 'dark'
  )

  useEffect(() => {
    document.documentElement.classList.toggle('theme-dark', darkMode)
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }, [darkMode])

  const toggle = useCallback(() => setDarkMode((prev) => !prev), [])

  return (
    <ThemeToggleContext.Provider value={toggle}>
      <LeafyGreenProvider darkMode={darkMode}>{children}</LeafyGreenProvider>
    </ThemeToggleContext.Provider>
  )
}
