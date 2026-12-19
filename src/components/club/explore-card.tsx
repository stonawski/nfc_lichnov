import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import { cx } from '@/lib/cx'

export type ExploreLink = {
  href: string
  eyebrow: string
  title: string
  text: string
}

type ExploreCardProps = ExploreLink & {
  /** sand: sand-100 card on a white section. card: card on a sand-100 section. */
  surface?: 'sand' | 'card'
}

/**
 * Signpost card (DESIGN.md v2, 7, Klubové stránky, ExploreCard): the whole card links on, radius
 * xl (lg below 640 px), at least 248 px high, ArrowUpRight in the corner, the eyebrow, the title
 * in the H2 look (an h3 element) and a body line. Hover: white, shadow-soft, 2 px up.
 */
export function ExploreCard({ href, eyebrow, title, text, surface = 'sand' }: ExploreCardProps) {
  return (
    <Link
      href={href}
      className={cx(
        'group flex h-full min-h-62 flex-col rounded-lg p-6 sm:rounded-xl md:p-8',
        'motion-safe:transition-[translate,box-shadow,background-color] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
        'hover:bg-white hover:shadow-soft',
        surface === 'sand' ? 'bg-sand-100' : 'border border-sand-200 bg-card',
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className="type-eyebrow text-brand-600">{eyebrow}</span>
        <ArrowUpRight
          size={20}
          aria-hidden="true"
          className="shrink-0 text-ink-500 group-hover:text-brand-600 motion-safe:transition-[translate,color] motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
        />
      </div>
      <div className="mt-auto pt-10">
        <h3 className="type-h2 text-balance break-words text-brand-900">{title}</h3>
        <p className="mt-3 type-body text-ink-500">{text}</p>
      </div>
    </Link>
  )
}

/** Signpost cards: 1 column, 2 from 768 px; three cards sit in one row from 1024 px. */
export function ExploreGrid({
  links,
  surface,
  className,
}: {
  links: readonly ExploreLink[]
  surface?: 'sand' | 'card'
  className?: string
}) {
  return (
    <ul
      className={cx(
        'grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6',
        // Four cards stay 2 × 2: four H2 titles in a row would break mid-word at 1024 px.
        links.length === 3 && 'lg:grid-cols-3',
        className,
      )}
    >
      {links.map((link) => (
        <li key={link.href}>
          <ExploreCard {...link} surface={surface} />
        </li>
      ))}
    </ul>
  )
}
