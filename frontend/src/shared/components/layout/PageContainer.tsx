import type { ReactNode } from 'react'
import { clsx } from 'clsx'

interface PageContainerProps {
  children: ReactNode
  /** Extra classes merged onto the wrapper (e.g. flex layout for a header). */
  className?: string
}

/** Centered, max-width (1200px) page wrapper with horizontal padding. */
export function PageContainer({ children, className }: PageContainerProps) {
  return (
    <div className={clsx('mx-auto w-full max-w-[1200px] px-6', className)}>
      {children}
    </div>
  )
}
