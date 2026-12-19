import { ArrowUpRight, ChevronRight, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { cx } from '@/lib/cx'

type BaseProps = {
  icon: LucideIcon
  /** Eyebrow above the value, such as „E-mail". */
  label: string
  value: ReactNode
  onDark?: boolean
  className?: string
}

type InfoTileProps = BaseProps &
  (
    | {
        /** Makes the whole tile a link: mailto, tel, or a page. */
        href: string
        /** Another site: opens in a new tab with the hidden note. */
        external?: boolean
        children?: never
      }
    | {
        href?: undefined
        external?: never
        /** A line under the value, such as a map link (only on tiles that are not links). */
        children?: ReactNode
      }
  )

/**
 * Contact tile (DESIGN.md v2, 7, Klubové stránky, ContactCard): card, radius xl (lg below
 * 640 px), the icon in a 48 px brand-50 / brand-700 tile (radius md), the label as an eyebrow and
 * the value in the subtitle style. With `href` the whole tile is the link (a target of at least
 * 88 px instead of the value's text line) and a chevron at its end shows it on touch screens too;
 * on hover the tile turns white and the value brand-600 and underlined. On dark surfaces the tile
 * is white /6 with a white /16 border, the icon mint. Long values (e-mail at 320 px) break
 * anywhere instead of widening the page.
 */
export function InfoTile(props: InfoTileProps) {
  const { icon: Icon, label, value, onDark = false, className } = props
  const linked = props.href !== undefined

  const tileClass = cx(
    'flex min-w-0 items-center gap-4 rounded-lg border p-5 sm:rounded-xl sm:p-6',
    onDark ? 'border-white/16 bg-white/6' : 'border-sand-200 bg-card',
    linked && 'group motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
    linked &&
      (onDark
        ? 'hover:bg-white/12 focus-visible:outline-white'
        : 'hover:bg-white hover:shadow-soft'),
    className,
  )

  const content = (
    <>
      <span
        className={cx(
          'inline-flex size-12 shrink-0 items-center justify-center rounded-md',
          onDark ? 'bg-white/10 text-mint' : 'bg-brand-50 text-brand-700',
        )}
      >
        <Icon size={24} aria-hidden="true" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className={cx('type-eyebrow', onDark ? 'text-on-dark-muted' : 'text-ink-500')}>
          {label}
        </span>
        <span
          className={cx(
            'type-subtitle [overflow-wrap:anywhere] tabular-nums',
            onDark ? 'text-white' : 'text-brand-900',
            linked && 'decoration-2 underline-offset-4 group-hover:underline',
            linked && 'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
            linked &&
              (onDark
                ? 'decoration-mint group-hover:text-mint'
                : 'decoration-brand-500 group-hover:text-brand-600'),
          )}
        >
          {value}
        </span>
        {!linked && props.children && <span className="mt-2">{props.children}</span>}
      </span>
    </>
  )

  if (props.href === undefined) return <div className={tileClass}>{content}</div>

  const Arrow = props.external ? ArrowUpRight : ChevronRight
  const arrow = (
    <Arrow
      size={20}
      aria-hidden="true"
      className={cx('shrink-0', onDark ? 'text-mint' : 'text-brand-600')}
    />
  )

  // Pages go through next/link; mailto:, tel: and other sites are plain anchors.
  if (!props.external && props.href.startsWith('/')) {
    return (
      <Link href={props.href} className={tileClass}>
        {content}
        {arrow}
      </Link>
    )
  }

  return (
    <a
      href={props.href}
      {...(props.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={tileClass}
    >
      {content}
      {props.external && <span className="sr-only"> (otevře se v novém okně)</span>}
      {arrow}
    </a>
  )
}
