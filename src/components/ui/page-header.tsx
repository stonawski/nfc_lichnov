import type { ReactNode } from 'react'

import { Container } from '@/components/ui/container'
import { TwoTone } from '@/components/ui/heading'

type PageHeaderProps = {
  title: ReactNode
  /** Second line of the two-tone H1, in brand-500. */
  accent?: ReactNode
  /** Eyebrow above the title, brand-600. */
  eyebrow?: ReactNode
  /** Lead paragraph (18 / 20 px, ink-900: it may sit on the photo backdrop). */
  lead?: ReactNode
  /** Under the lead: a chip with a count, buttons or HeroFacts. */
  children?: ReactNode
}

/**
 * Page hero (DESIGN.md v2, 7, Hero stránky): eyebrow, two-tone H1, lead and an optional extra on
 * the right from 1024 px, below it on smaller screens. The height follows the content: 48 / 80 px
 * above, 48 / 64 px below. The photo backdrop and the offset under the floating header come
 * with the site chrome.
 */
export function PageHeader({ title, accent, eyebrow, lead, children }: PageHeaderProps) {
  return (
    <Container as="header" className="pt-12 pb-12 md:pt-20 md:pb-16">
      <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          {eyebrow && <p className="mb-3 type-eyebrow text-brand-600">{eyebrow}</p>}
          <h1 className="type-h1 text-balance">
            <TwoTone title={title} accent={accent} />
          </h1>
        </div>
        {(lead || children) && (
          <div className="lg:col-span-5 lg:pb-2">
            {lead && <p className="max-w-[60ch] type-lead text-ink-900">{lead}</p>}
            {children && <div className={lead ? 'mt-6' : undefined}>{children}</div>}
          </div>
        )}
      </div>
    </Container>
  )
}

export type HeroFact = { value: ReactNode; label: string }

/** Facts in a hero: cells split by a brand-900 /10 line, value 24 px / 900, eyebrow label. */
export function HeroFacts({ facts }: { facts: HeroFact[] }) {
  return (
    <dl className="grid grid-cols-2 border-t border-brand-900/10 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
      {facts.map((fact) => (
        <div
          key={fact.label}
          className="flex flex-col-reverse gap-1 border-b border-brand-900/10 py-4 pr-4"
        >
          <dt className="type-eyebrow text-ink-500">{fact.label}</dt>
          <dd className="text-[24px] leading-none font-black tracking-[-0.03em] text-brand-900 tabular-nums">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
