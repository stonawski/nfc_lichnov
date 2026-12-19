import type { ReactNode } from 'react'

import { Container } from '@/components/ui/container'
import { TwoTone } from '@/components/ui/heading'
import { PhotoBackdrop, PhotoBackdropBelow } from '@/components/ui/photo-backdrop'

type PageHeaderProps = {
  title: ReactNode
  /** Second line of the two-tone H1, in brand-500. */
  accent?: ReactNode
  /** Eyebrow above the title, brand-600. */
  eyebrow?: ReactNode
  /** Lead paragraph (18 / 20 px, ink-900). */
  lead?: ReactNode
  /** Under the lead: a chip with a count, buttons or HeroFacts. */
  children?: ReactNode
}

/**
 * Page hero (DESIGN.md v2, 7, Hero stránky) on the light photo backdrop (5.1). It moves up under
 * the floating header (84 / 88 px), then the height follows the content: 48 / 80 px above the
 * text, 48 / 64 px below. From 1024 px the text column keeps to the left 52 %, where the sand veil
 * covers the photo by at least 90 % (5.3: the lead is ink-900, the accent brand-500), so the lead
 * and the extras sit under the H1. Below 1024 px the photo starts under the hero and runs on
 * behind the first content of the page.
 */
export function PageHeader({ title, accent, eyebrow, lead, children }: PageHeaderProps) {
  return (
    <header className="relative -mt-21 sm:-mt-22">
      <PhotoBackdrop />
      <Container className="pt-33 pb-12 sm:pt-34 md:pt-42 md:pb-16">
        <div className="lg:max-w-[52%]">
          {eyebrow && <p className="mb-3 type-eyebrow text-brand-600">{eyebrow}</p>}
          <h1 className="type-h1 text-balance">
            <TwoTone title={title} accent={accent} />
          </h1>
          {lead && <p className="mt-6 max-w-[60ch] type-lead text-ink-900">{lead}</p>}
          {children && <div className="mt-6">{children}</div>}
        </div>
      </Container>
      <PhotoBackdropBelow />
    </header>
  )
}

export type HeroFact = { value: ReactNode; label: string }

/** Facts in a hero: cells split by a brand-900 /10 line, value 24 px / 900, eyebrow label. */
export function HeroFacts({ facts }: { facts: readonly HeroFact[] }) {
  return (
    <dl className="grid grid-cols-2 border-t border-brand-900/10 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="flex flex-col-reverse justify-end gap-1 border-b border-brand-900/10 py-4 pr-4"
        >
          <dt className="type-eyebrow text-ink-500">{fact.label}</dt>
          <dd className="text-[1.5rem] leading-none font-black tracking-[-0.03em] text-brand-900 tabular-nums">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
