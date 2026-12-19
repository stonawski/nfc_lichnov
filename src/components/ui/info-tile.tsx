import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

type InfoTileProps = {
  icon: LucideIcon
  /** Eyebrow above the value, such as „E-mail". */
  label: string
  value: ReactNode
  /** Makes the value a link: mailto, tel, or a page. */
  href?: string
  /** Another site: opens in a new tab with the hidden note. */
  external?: boolean
  /** A line under the value, such as a map link. */
  children?: ReactNode
  onDark?: boolean
  className?: string
}

/**
 * Contact tile (DESIGN.md v2, 7, Klubové stránky, ContactCard): card, radius xl (lg below
 * 640 px), the icon in a 48 px brand-50 / brand-700 tile (radius md), the label as an eyebrow and
 * the value in the subtitle style. A linked value turns brand-600 and underlined on hover. On dark
 * surfaces the tile is white /6 with a white /16 border, the icon mint.
 */
export function InfoTile({
  icon: Icon,
  label,
  value,
  href,
  external = false,
  children,
  onDark = false,
  className,
}: InfoTileProps) {
  const valueClass = cx(
    'type-subtitle break-words tabular-nums',
    onDark ? 'text-white' : 'text-brand-900',
  )

  return (
    <div
      className={cx(
        'flex items-center gap-4 rounded-lg border p-5 sm:rounded-xl sm:p-6',
        onDark ? 'border-white/16 bg-white/6' : 'border-sand-200 bg-card',
        className,
      )}
    >
      <span
        className={cx(
          'inline-flex size-12 shrink-0 items-center justify-center rounded-md',
          onDark ? 'bg-white/10 text-mint' : 'bg-brand-50 text-brand-700',
        )}
      >
        <Icon size={24} aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className={cx('type-eyebrow', onDark ? 'text-on-dark-muted' : 'text-ink-500')}>
          {label}
        </span>
        {href ? (
          <a
            href={href}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            className={cx(
              valueClass,
              'decoration-2 underline-offset-4 hover:underline',
              'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
              onDark
                ? 'decoration-mint hover:text-mint focus-visible:outline-white'
                : 'decoration-brand-500 hover:text-brand-600',
            )}
          >
            {value}
            {external && <span className="sr-only"> (otevře se v novém okně)</span>}
          </a>
        ) : (
          <span className={valueClass}>{value}</span>
        )}
        {children && <span className="mt-2">{children}</span>}
      </span>
    </div>
  )
}
