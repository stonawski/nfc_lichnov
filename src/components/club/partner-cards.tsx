import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

import type { Partner, PartnerLogo } from '@/config/partners'
import { cx } from '@/lib/cx'

/** Width of a logo drawn `height` px tall, from the file's own aspect ratio. */
function widthAt(logo: PartnerLogo, height: number): number {
  return Math.round((height * logo.width) / logo.height)
}

/** "https://www.lichnov.cz" gives "lichnov.cz". */
export function displayHost(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

/**
 * The whole card links to the partner's website in a new tab, when the partner has one: white,
 * sand-200 border, radius xl (lg below 640 px); a linked card lifts 2 px with shadow-soft on hover
 * and shows ArrowUpRight in the corner. White, not card, so logos with a white background blend in.
 */
function CardLink({
  partner,
  className,
  children,
}: {
  partner: Partner
  className: string
  children: ReactNode
}) {
  const base = cx(
    'relative flex h-full rounded-lg border border-sand-200 bg-white sm:rounded-xl',
    className,
  )
  if (!partner.url) return <div className={base}>{children}</div>
  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cx(
        'group',
        base,
        'hover:shadow-soft motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
      )}
    >
      {children}
      <ArrowUpRight
        size={20}
        aria-hidden="true"
        className="absolute top-4 right-4 text-ink-500 group-hover:text-brand-600 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"
      />
      <span className="sr-only"> (otevře se v novém okně)</span>
    </a>
  )
}

/**
 * Logo card: the logo centred in a box 64 px tall and at most 256 px wide (a banner fills the
 * width of a card that spans two columns), the name under it (small, ink-500). Without a logo the
 * name stands in its place in the h3 style.
 */
export function PartnerCard({ partner }: { partner: Partner }) {
  return (
    <CardLink
      partner={partner}
      className="min-h-44 flex-col items-center justify-center gap-4 px-4 pt-10 pb-6 text-center sm:px-6"
    >
      {partner.logo ? (
        <>
          <Image
            src={partner.logo.src}
            alt=""
            width={widthAt(partner.logo, 64)}
            height={64}
            className="h-16 w-auto max-w-[min(100%,16rem)] object-contain"
          />
          <span className="type-small text-ink-500">{partner.name}</span>
        </>
      ) : (
        <span className="flex min-h-16 items-center type-h3 text-balance text-brand-900">
          {partner.name}
        </span>
      )}
    </CardLink>
  )
}

/** The generální partner: one wide card with a large logo, the eyebrow, the name and the website. */
export function GeneralPartnerCard({ partner, label }: { partner: Partner; label: string }) {
  return (
    <CardLink
      partner={partner}
      className="flex-col items-center gap-6 px-6 py-10 text-center sm:flex-row sm:gap-10 sm:px-10 sm:text-left md:px-14 md:py-12"
    >
      {partner.logo && (
        <Image
          src={partner.logo.src}
          alt=""
          width={widthAt(partner.logo, 160)}
          height={160}
          className="h-32 w-auto object-contain md:h-40"
        />
      )}
      <span className="flex flex-col gap-3">
        <span className="type-eyebrow text-brand-600">{label}</span>
        <span className="type-h2 text-balance text-brand-900">{partner.name}</span>
        {partner.url && <span className="type-small text-ink-500">{displayHost(partner.url)}</span>}
      </span>
    </CardLink>
  )
}
