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
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-surface-secondary text-content-secondary">
        {icon}
      </div>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-6xl font-bold tracking-tight text-content-primary">
          404
        </h1>
        <p className="max-w-sm text-base text-content-secondary">{message}</p>
      </div>
      {backLink && (
        <Button variant="primary" onClick={() => navigate(backLink.to)}>
          {backLink.label}
        </Button>
      )}
    </div>
  )
}
