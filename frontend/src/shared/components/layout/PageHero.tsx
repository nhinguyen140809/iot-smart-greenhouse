import type { ReactNode } from 'react'
import { PageContainer } from './PageContainer'
import { TechLabel } from '../ui/TechLabel'

interface PageHeroProps {
  /** Monospace uppercase eyebrow above the title (the "tech-label"). */
  label: string
  /** Main page heading. */
  title: string
  /** Supporting copy under the title. */
  subtitle: ReactNode
}

/**
 * Dark MongoDB-brand page hero: a fixed forest-black band with a green
 * tech-label eyebrow, green H1, and muted subtitle. Used at the top of
 * feature pages (Dashboard, Operations).
 */
export function PageHero({ label, title, subtitle }: PageHeroProps) {
  return (
    <section className="bg-forest-black py-20">
      <PageContainer>
        <TechLabel variant="accent">{label}</TechLabel>
        <h1 className="mt-2 text-mongo-green">{title}</h1>
        <p className="mt-2 max-w-[600px] text-lg text-silver-teal">{subtitle}</p>
      </PageContainer>
    </section>
  )
}
