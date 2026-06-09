import { useEffect } from 'react'
import { BrowserRouter, useRoutes, useNavigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import LeafyGreenProvider from '@leafygreen-ui/leafygreen-provider'
import { ToastProvider } from '@leafygreen-ui/toast'
import { ThemeProvider, useTheme } from './contexts/ThemeContext'
import { routes } from './routes'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
})

function LGBridge({ children }: { children: React.ReactNode }) {
  const { isDark } = useTheme()
  return <LeafyGreenProvider darkMode={isDark}>{children}</LeafyGreenProvider>
}

function AppRoutes() {
  const element = useRoutes(routes)
  const navigate = useNavigate()

  useEffect(() => {
    const handleAuthError = () => navigate('/login')
    window.addEventListener('auth_error', handleAuthError)
    return () => window.removeEventListener('auth_error', handleAuthError)
  }, [navigate])

  return element
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LGBridge>
          <ToastProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </ToastProvider>
        </LGBridge>
      </ThemeProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
