import { ArrowUpRight } from 'lucide-react'

import { SocialIcon } from '@/components/ui/social-icon'
import type { SocialNetwork } from '@/config/club'
import { socialLinks } from '@/config/navigation'
import { cx } from '@/lib/cx'

/** Brand colours, only on the icon (DESIGN.md v2, 7, Sociální sítě; 12, the one exception). */
const NETWORK_COLOR: Record<SocialNetwork, string> = {
  facebook: 'text-[#1877F2]',
  instagram: 'text-[#E1306C]',
  tiktok: 'text-[#000000]',
}

/** "https://www.instagram.com/nfc_lichnov_z.s" gives "@nfc_lichnov_z.s". */
export function profileHandle(url: string): string {
  const last = new URL(url).pathname.split('/').filter(Boolean).at(-1) ?? ''
  return `@${last.replace(/^@/, '')}`
}

/**
 * One card per social profile (DESIGN.md v2, 7, Sociální sítě): card, radius lg, at least 208 px
 * high, the icon in a 56 px white tile (radius md) in the network's colour, the name in the
 * subtitle style with the profile handle under it, and ArrowUpRight. Hover lifts 2 px with
 * shadow-soft; the card never fills with the network colour. Links come from
 * `src/config/club.ts` only. `descriptions` adds one line per network from 640 px (home page).
 */
export function SocialCards({
  className,
  descriptions,
}: {
  className?: string
  descriptions?: Record<SocialNetwork, string>
}) {
  return (
    <ul className={cx('grid grid-cols-1 gap-4 sm:grid-cols-3 lg:gap-6', className)}>
      {socialLinks.map((link) => (
        <li key={link.network}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cx(
              // Below 640 px one compact row: icon, name, arrow. From 640 px a 208 px card.
              'group relative flex h-full items-center gap-4 rounded-lg border border-sand-200 bg-card p-5',
              'sm:min-h-52 sm:flex-col sm:items-stretch sm:justify-between sm:gap-6 sm:p-6',
              'motion-safe:transition-[translate,box-shadow,background-color] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
              'hover:bg-white hover:shadow-soft',
            )}
          >
            <span className="max-sm:contents sm:flex sm:items-start sm:justify-between sm:gap-4">
              <span
                className={cx(
                  'inline-flex size-14 shrink-0 items-center justify-center rounded-md bg-white ring-1 ring-sand-200 ring-inset',
                  NETWORK_COLOR[link.network],
                )}
              >
                <SocialIcon network={link.network} size={24} />
              </span>
              <ArrowUpRight
                size={20}
                aria-hidden="true"
                className="shrink-0 text-ink-500 group-hover:text-brand-600 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out max-sm:order-last"
              />
            </span>
            <span className="min-w-0 max-sm:flex-1">
              <span className="block type-subtitle text-brand-900">{link.label}</span>
              {/* A handle has no spaces: it may break anywhere when the text is enlarged. */}
              <span className="mt-1 block type-small [overflow-wrap:anywhere] text-ink-500">
                {profileHandle(link.href)}
              </span>
              {descriptions && (
                <span className="mt-3 block type-small text-ink-900 max-sm:hidden">
                  {descriptions[link.network]}
                </span>
              )}
            </span>
            <span className="sr-only"> (otevře se v novém okně)</span>
          </a>
        </li>
      ))}
    </ul>
  )
}
