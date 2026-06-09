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
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      {icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-secondary text-content-secondary">
          {icon}
        </div>
      )}
      <p className="max-w-xs text-sm text-content-secondary">{message}</p>
      {action && (
        <Button variant="default" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  )
}
