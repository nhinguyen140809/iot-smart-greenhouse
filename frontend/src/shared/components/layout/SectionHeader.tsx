import type { ReactNode } from 'react'

interface SectionHeaderProps {
  /** Section heading (rendered as an H2). */
  title: string
  /** Optional supporting copy under the title. */
  subtitle?: ReactNode
  /** Optional trailing controls (badges, buttons) aligned to the right. */
  actions?: ReactNode
}

/**
 * Title + subtitle row with a bottom rule, used to open a content section.
 * Optional `actions` sit on the right (e.g. a Refresh button or status badges).
 */
export function SectionHeader({ title, subtitle, actions }: SectionHeaderProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6 border-b-2 border-edge-secondary pb-4">
      <div>
        <h2 className="mb-1">{title}</h2>
        {subtitle && (
          <p className="text-sm text-content-secondary">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-4">{actions}</div>}
    </div>
  )
}
