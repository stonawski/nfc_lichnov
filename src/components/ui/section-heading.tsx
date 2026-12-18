import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/ui/button'
import { TwoTone } from '@/components/ui/heading'
import { cx } from '@/lib/cx'

type SectionHeadingProps = {
  /** Id of the H2, for the section's `aria-labelledby`. */
  id: string
  title: ReactNode
  /** Second line of the two-tone H2. */
  accent?: ReactNode
  eyebrow?: ReactNode
  /** Short paragraph under the heading, max 672 px. */
  lead?: ReactNode
  /** Link on the right (below on mobile), such as „Všechny zápasy". */
  link?: { href: string; label: string }
  onDark?: boolean
  className?: string
}

/**
 * Section heading (DESIGN.md v2, 7, Nadpis sekce): eyebrow brand-600 (mint on dark), H2, an
 * optional lead and a link as a small light button with ArrowRight (ghost on dark). Leave 32 px
 * to the content below (`mt-8` on it).
 */
export function SectionHeading({
  id,
  title,
  accent,
  eyebrow,
  lead,
  link,
  onDark = false,
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={cx('flex flex-col gap-6 md:flex-row md:items-end md:justify-between', className)}
    >
      <div>
        {eyebrow && (
          <p className={cx('mb-3 type-eyebrow', onDark ? 'text-mint' : 'text-brand-600')}>
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="type-h2 text-balance">
          <TwoTone title={title} accent={accent} onDark={onDark} />
        </h2>
        {lead && (
          <p
            className={cx(
              'mt-4 max-w-[672px] type-body',
              onDark ? 'text-on-dark-muted' : 'text-ink-500',
            )}
          >
            {lead}
          </p>
        )}
      </div>
      {link && (
        <ButtonLink
          href={link.href}
          variant={onDark ? 'ghost' : 'light'}
          size="sm"
          iconEnd={ArrowRight}
          className="self-start md:self-auto"
        >
          {link.label}
        </ButtonLink>
      )}
    </div>
  )
}
