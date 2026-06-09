import type { ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { clsx } from 'clsx'

/*
 * Monospace uppercase "database field" eyebrow label.
 *   default — dark-green text on a faint green tint (standalone labels)
 *   accent  — mongo-green on a green tint, for use on dark brand surfaces
 *   bare    — text only, no background or padding (inline in cards)
 */
const techLabel = cva(
  'inline-block font-mono text-xs font-semibold uppercase tracking-[0.1em]',
  {
    variants: {
      variant: {
        default: 'rounded-sm bg-dark-green/5 px-1.5 py-0.5 text-dark-green',
        accent: 'rounded-sm bg-mongo-green/10 px-1.5 py-0.5 text-mongo-green',
        bare: 'text-dark-green',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

interface TechLabelProps extends VariantProps<typeof techLabel> {
  children: ReactNode
  className?: string
}

export function TechLabel({ variant, className, children }: TechLabelProps) {
  return <p className={clsx(techLabel({ variant }), className)}>{children}</p>
}
