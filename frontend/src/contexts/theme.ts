import { createContext, useContext } from 'react'

/*
 * Dark mode lives in LeafyGreenProvider (the source of truth) — read it with
 * LeafyGreen's `useDarkMode()`. This context only exposes the toggle owned by
 * ThemeProvider (see ThemeContext.tsx). Kept in a non-component file so the
 * provider module stays Fast-Refresh friendly.
 */
export const ThemeToggleContext = createContext<() => void>(() => {})

export const useThemeToggle = () => useContext(ThemeToggleContext)
