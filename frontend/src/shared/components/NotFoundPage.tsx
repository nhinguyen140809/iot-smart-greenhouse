import { useNavigate } from 'react-router-dom'
import Button from '@leafygreen-ui/button'
import { FileQuestion } from 'lucide-react'

interface NotFoundPageProps {
  icon?: React.ReactNode
  message?: string
  backLink?: {
    label: string
    to: string
  }
}

export function NotFoundPage({
  icon = <FileQuestion size={40} />,
  message = 'The page you are looking for does not exist.',
  backLink = { label: 'Go back home', to: '/' },
}: NotFoundPageProps) {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4 px-4 text-center">
      <div
        className="flex items-center justify-center w-20 h-20 rounded-full"
        style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
      >
        {icon}
      </div>
      <div className="flex flex-col gap-2">
        <h1
          className="text-6xl font-bold tracking-tight"
          style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-family-display)' }}
        >
          404
        </h1>
        <p className="text-base max-w-sm" style={{ color: 'var(--text-secondary)' }}>
          {message}
        </p>
      </div>
      {backLink && (
        <Button variant="primary" onClick={() => navigate(backLink.to)}>
          {backLink.label}
        </Button>
      )}
    </div>
  )
}
