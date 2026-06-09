import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Leaf, LogOut, Moon, Sun, User as UserIcon } from 'lucide-react'
import Button from '@leafygreen-ui/button'
import { useDarkMode } from '@leafygreen-ui/leafygreen-provider'
import { useThemeToggle } from '../contexts/theme'
import { PageContainer } from '../shared/components/layout'
import { logout, getCurrentUser } from '../services'

const navItems = [
  { label: 'Overview', path: '/' },
  { label: 'Alerts', path: '/alerts' },
  { label: 'Operations', path: '/operations' },
]

export const Header: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const user = getCurrentUser()
  const { darkMode } = useDarkMode()
  const toggleTheme = useThemeToggle()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path: string) =>
    (path === '/' && location.pathname === '/') ||
    (path !== '/' && location.pathname.startsWith(path))

  return (
    <header className="sticky top-0 z-[1000] flex h-18 items-center border-b border-teal-gray/50 bg-forest-black/90 text-white backdrop-blur-[8px]">
      <PageContainer className="flex items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-white transition-opacity hover:opacity-90"
        >
          <Leaf className="text-mongo-green" size={28} />
          <span className="text-lg font-bold tracking-[-0.01em]">
            Smart Agricultural
          </span>
        </Link>

        <nav className="flex gap-8 rounded-full bg-white/5 px-3 py-1.5">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`rounded-full px-3 py-1 text-[0.9375rem] font-medium transition ${
                isActive(item.path)
                  ? 'bg-mongo-green text-forest-black'
                  : 'text-silver-teal hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-6">
          <button
            onClick={toggleTheme}
            className="flex items-center rounded-sm p-1.5 text-silver-teal transition-colors hover:text-white"
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/recommendations">
            <Button variant="primary" size="small">
              Recommendations
            </Button>
          </Link>

          {user && (
            <div className="flex items-center gap-4 rounded-lg bg-white/5 px-3 py-1 text-sm text-white">
              <UserIcon size={16} />
              <span className="font-semibold text-mongo-green">
                {user.username}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center p-1 text-silver-teal transition-colors hover:text-content-error"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </PageContainer>
    </header>
  )
}
