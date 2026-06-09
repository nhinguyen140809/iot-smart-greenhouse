import Button from '@leafygreen-ui/button'

interface EmptyStateAction {
  label: string
  onClick: () => void
}

interface EmptyStateProps {
  message: string
  icon?: React.ReactNode
  action?: EmptyStateAction
}

export function EmptyState({ message, icon, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 px-4 text-center">
      {icon && (
        <div
          className="flex items-center justify-center w-14 h-14 rounded-full"
          style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
        >
          {icon}
        </div>
      )}
      <p className="text-sm max-w-xs" style={{ color: 'var(--text-secondary)' }}>
        {message}
      </p>
      {action && (
        <div className="mt-1">
          <Button variant="default" onClick={action.onClick}>
            {action.label}
          </Button>
        </div>
      )}
    </div>
  )
}
