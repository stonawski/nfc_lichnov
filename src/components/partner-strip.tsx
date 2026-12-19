import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import {
  fitLogo,
  leadPartnerLabel,
  logoGridColumns,
  type Partner,
  type PartnerStripVariant,
  partners,
  stripPartners,
} from '@/config/partners'
import { cx } from '@/lib/cx'

const TITLE_ID = 'pas-partneru'

/**
 * Card widths for a centred wrapping row with gaps of 8 px (12 px from 640 px). Static strings, so
 * Tailwind finds them. Below 640 px every row has two cards.
 */
const HALF_WIDTH = 'basis-[calc((100%-0.5rem)/2)]'
const THIRD_WIDTH = 'basis-[calc((100%-1rem)/3)]'
/** The compact strip keeps its cards in one row below 640 px (up to three). */
const COMPACT_WIDTH: Record<number, string> = { 1: 'basis-full', 2: HALF_WIDTH, 3: THIRD_WIDTH }
const SM_WIDTH: Record<number, string> = {
  1: 'sm:basis-full',
  2: 'sm:basis-[calc((100%-0.75rem)/2)]',
  3: 'sm:basis-[calc((100%-1.5rem)/3)]',
  4: 'sm:basis-[calc((100%-2.25rem)/4)]',
}
const LG_WIDTH: Record<number, string> = {
  1: 'lg:basis-full',
  2: 'lg:basis-[calc((100%-0.75rem)/2)]',
  3: 'lg:basis-[calc((100%-1.5rem)/3)]',
  4: 'lg:basis-[calc((100%-2.25rem)/4)]',
  5: 'lg:basis-[calc((100%-3rem)/5)]',
  6: 'lg:basis-[calc((100%-3.75rem)/6)]',
}

/** Columns per row: 640 to 1023 px and from 1024 px; the top row stays one row where it fits. */
const LEAD_COLUMNS = { sm: [1, 4], lg: [1, 4] } as const
const REST_COLUMNS = { sm: [3, 4], lg: [4, 6] } as const

/**
 * The size a logo file is requested at (its box at the widest layout); the logo itself fills its
 * box with `object-contain`, so a small file is drawn larger than its pixels instead of shrinking
 * on a 2× screen.
 */
const LEAD_BOX = { width: 352, height: 80 }
const REST_BOX = { width: 208, height: 72 }

function widthClass(
  count: number,
  columns: { sm: readonly [number, number]; lg: readonly [number, number] },
) {
  return cx(
    SM_WIDTH[logoGridColumns(count, ...columns.sm)],
    LG_WIDTH[logoGridColumns(count, ...columns.lg)],
  )
}

function Logo({ partner, box }: { partner: Partner; box: { width: number; height: number } }) {
  if (!partner.logo) return null
  const size = fitLogo(partner.logo, box.width, box.height)
  return (
    <Image
      src={partner.logo.src}
      alt={partner.name}
      width={size.width}
      height={size.height}
      className="h-full w-full object-contain"
    />
  )
}

/**
 * A white card with a sand-200 border; with the partner's website the whole card links there in a
 * new tab and lifts 2 px with shadow-soft on hover.
 */
function PartnerTile({
  partner,
  className,
  children,
}: {
  partner: Partner
  className: string
  children: ReactNode
}) {
  const base = cx('relative border border-sand-200 bg-white', className)
  if (!partner.url) return <div className={base}>{children}</div>
  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cx(
        base,
        'hover:shadow-soft motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
      )}
    >
      {children}
      <span className="sr-only"> (otevře se v novém okně)</span>
    </a>
  )
}

/**
 * Generální and hlavní partners: a larger card with the logo (or the name) and the role. In the
 * compact strip the three cards share one row below 640 px too, so the card is smaller there and
 * the role may wrap.
 */
function LeadTile({ partner, compact }: { partner: Partner; compact: boolean }) {
  return (
    <PartnerTile
      partner={partner}
      className={cx(
        'flex h-full flex-col items-center justify-center rounded-lg text-center sm:min-h-36 sm:gap-3 sm:p-4',
        compact ? 'gap-2 p-2' : 'min-h-32 gap-3 p-4',
      )}
    >
      <span
        className={cx('flex w-full items-center justify-center sm:h-20', compact ? 'h-14' : 'h-16')}
      >
        {partner.logo ? (
          <Logo partner={partner} box={LEAD_BOX} />
        ) : (
          <span
            className={cx(
              'leading-tight font-extrabold text-balance text-brand-900 sm:text-[1.125rem]',
              compact ? 'text-[0.875rem]' : 'text-[1rem]',
            )}
          >
            {partner.name}
          </span>
        )}
      </span>
      <span className="type-eyebrow text-balance text-ink-500">{leadPartnerLabel(partner)}</span>
    </PartnerTile>
  )
}

/** Every other partner: the logo in a card 88 px tall (96 px from 640 px), 12 px clear inside. */
function RestTile({ partner }: { partner: Partner }) {
  return (
    <PartnerTile
      partner={partner}
      className="flex h-22 items-center justify-center rounded-md p-3 sm:h-24"
    >
      {partner.logo ? (
        <Logo partner={partner} box={REST_BOX} />
      ) : (
        <span className="line-clamp-2 text-center type-small font-extrabold text-brand-900">
          {partner.name}
        </span>
      )}
    </PartnerTile>
  )
}

/**
 * The partner strip above the footer (DESIGN.md v2, 7, Patička a pás partnerů): white, a sand-200
 * line on top, logos in full colour and in view, nothing moves. `full` (homepage): the generální
 * and hlavní partners stand in larger cards in their own top row, the rest in a grid of two
 * columns below 640 px; no logo stands alone in a last row (`logoGridColumns`; below 640 px the
 * odd card spans the row: the first one on top, the last one below). `compact` (every other page,
 * `partnerStripVariant`): only the top row, in one row on phones too, and „Všichni partneři".
 */
export function PartnerStrip({ variant }: { variant: PartnerStripVariant }) {
  if (partners.length === 0) return null
  const compact = variant === 'compact'
  const { lead, rest: all } = stripPartners()
  const rest = compact ? [] : all
  const leadWidth = widthClass(lead.length, LEAD_COLUMNS)
  const restWidth = widthClass(rest.length, REST_COLUMNS)

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="border-t border-sand-200 bg-white py-10 md:py-12"
    >
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id={TITLE_ID} className="type-eyebrow text-brand-600">
            Partneři klubu
          </h2>
          <ButtonLink href="/klub/partneri" variant="light" size="sm" iconEnd={ArrowRight}>
            Všichni partneři
          </ButtonLink>
        </div>

        {lead.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-2 sm:gap-3">
            {lead.map((partner, index) => (
              <li
                key={partner.name}
                className={cx(
                  'shrink-0',
                  compact
                    ? (COMPACT_WIDTH[lead.length] ?? THIRD_WIDTH)
                    : index === 0 && lead.length % 2 === 1
                      ? 'basis-full'
                      : HALF_WIDTH,
                  leadWidth,
                )}
              >
                <LeadTile partner={partner} compact={compact} />
              </li>
            ))}
          </ul>
        )}

        {rest.length > 0 && (
          <ul
            className={cx(
              'flex flex-wrap justify-center gap-2 sm:gap-3',
              lead.length > 0 ? 'mt-2 sm:mt-3' : 'mt-6',
            )}
          >
            {rest.map((partner, index) => (
              <li
                key={partner.name}
                className={cx(
                  'shrink-0',
                  index === rest.length - 1 && rest.length % 2 === 1 ? 'basis-full' : HALF_WIDTH,
                  restWidth,
                )}
              >
                <RestTile partner={partner} />
              </li>
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
