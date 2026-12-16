import Image from 'next/image'
import type { ReactNode } from 'react'

import type { Partner, PartnerLogo } from '@/config/partners'
import { cx } from '@/lib/cx'

/** Width of a logo drawn `height` px tall, from the file's own aspect ratio. */
function widthAt(logo: PartnerLogo, height: number): number {
  return Math.round((height * logo.width) / logo.height)
}

/** "https://www.lichnov.cz" gives "lichnov.cz". */
function displayHost(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

const nameHover =
  'decoration-club-green decoration-2 underline-offset-4 group-hover:underline group-focus-visible:underline'

/** The whole card links to the partner's website in a new tab, when the partner has one. */
function CardLink({
  partner,
  className,
  children,
}: {
  partner: Partner
  className: string
  children: ReactNode
}) {
  if (!partner.url) return <div className={className}>{children}</div>
  return (
    <a
      href={partner.url}
      target="_blank"
      rel="noopener noreferrer"
      className={cx('group', className)}
    >
      {children}
      <span className="sr-only"> (otevře se v novém okně)</span>
    </a>
  )
}

/**
 * Logo card on paper-2: the logo centred, at most 64 px tall, the name small under it. Without a
 * logo the name stands in its place in display-md. Multiply blends white logo backgrounds into
 * paper-2.
 */
export function PartnerCard({ partner }: { partner: Partner }) {
  return (
    <CardLink
      partner={partner}
      className="flex h-full min-h-44 flex-col items-center justify-center gap-4 bg-paper-2 px-5 py-8 text-center"
    >
      {partner.logo ? (
        <>
          <Image
            src={partner.logo.src}
            alt=""
            width={widthAt(partner.logo, 64)}
            height={64}
            className="h-16 w-auto max-w-full object-contain mix-blend-multiply"
          />
          <span className={cx('text-small', nameHover)}>{partner.name}</span>
        </>
      ) : (
        <span className={cx('text-display-md text-forest', nameHover)}>{partner.name}</span>
      )}
    </CardLink>
  )
}

/** The generální partner: one wide card with a large logo, the name and the website. */
export function GeneralPartnerCard({ partner }: { partner: Partner }) {
  return (
    <CardLink
      partner={partner}
      className="flex flex-col items-center gap-6 bg-paper-2 px-6 py-10 text-center sm:flex-row sm:gap-10 sm:px-10 sm:text-left md:px-14 md:py-12"
    >
      {partner.logo && (
        <Image
          src={partner.logo.src}
          alt=""
          width={widthAt(partner.logo, 160)}
          height={160}
          className="h-32 w-auto object-contain mix-blend-multiply md:h-40"
        />
      )}
      <span>
        <span className={cx('text-display-md text-forest', nameHover)}>{partner.name}</span>
        {partner.url && (
          <span className="mt-2 block text-small text-ink/70">{displayHost(partner.url)}</span>
        )}
      </span>
    </CardLink>
  )
}
