import Link from 'next/link'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

import { FadeRow } from '@/components/ui/fade-row'
import { TeamDot } from '@/components/ui/team-dot'
import { cx } from '@/lib/cx'

/**
 * Filters and tabs (DESIGN.md v2, 7, Filtry a záložky): one component for every choice of team,
 * category, metric or page, in two looks.
 * - pill: fully round, 44 px high. Active brand-900 with white text; inactive white with a
 *   sand-200 ring and ink-500 text; hover brand-900 text and a field-line ring.
 * - segment: tabs inside a group (see `segmentGroupClass`), radius sm, 44 px high, same colours.
 * Semantics follow the function: links to other URLs use `aria-current="page"` (FilterLinks),
 * switching content on the page is a tablist (Tabs in ./tabs), toggles use `aria-pressed`
 * (FilterButton).
 */
export type FilterLook = 'pill' | 'segment'

/** Where a segment group sits: on a light surface or on the glass over a photo. */
export type FilterSurface = 'light' | 'glass'

type FilterClassOptions = {
  selected: boolean
  look?: FilterLook
  surface?: FilterSurface
  className?: string
}

export function filterClass({
  selected,
  look = 'pill',
  surface = 'light',
  className,
}: FilterClassOptions) {
  return cx(
    'inline-flex min-h-11 shrink-0 items-center justify-center gap-2 px-4 whitespace-nowrap type-button-sm',
    'motion-safe:transition-[background-color,color,box-shadow] motion-safe:duration-200 motion-safe:ease-out',
    look === 'pill' ? 'rounded-full' : 'rounded-sm',
    selected
      ? 'bg-brand-900 text-white'
      : cx(
          // ink-500 never sits on a photo (DESIGN.md v2, 5.3): the glass group uses brand-900.
          surface === 'glass' ? 'text-brand-900' : 'text-ink-500 hover:text-brand-900',
          look === 'pill'
            ? 'bg-white ring-1 ring-sand-200 ring-inset hover:ring-field-line'
            : 'hover:bg-white',
        ),
    className,
  )
}

/** The container of a segment group: radius md, 4 px padding. */
export function segmentGroupClass(surface: FilterSurface = 'light', className?: string) {
  return cx(
    'inline-flex max-w-full gap-1 rounded-md p-1',
    surface === 'light'
      ? 'bg-sand-100'
      : 'bg-white/75 ring-1 ring-white/70 ring-inset backdrop-blur-md',
    className,
  )
}

/**
 * Block around a scrolling row. `contain: inline-size` keeps the row's content out of the
 * parent's minimum width, so the row scrolls instead of widening the page. It takes the full
 * available width, so put it in normal block or grid flow, not inside a shrink-to-fit box.
 */
export const scrollFrameClass = 'block min-w-0 contain-inline-size'

/**
 * Rows with this many items or fewer wrap onto more lines on phones, so every choice is in view
 * (club decision, Dec 2026: the team switcher and the /zapasy filter). Longer rows (the team
 * section nav) scroll sideways with edge fades. DESIGN.md v2, 7, Filtry a záložky.
 */
export const WRAP_MAX_ITEMS = 6

export function rowWraps(count: number): boolean {
  return count <= WRAP_MAX_ITEMS
}

/** A short row of pills: wraps on every width. */
export const filterWrapClass = 'flex flex-wrap gap-2'

/**
 * A long row of pills: scrolls sideways on mobile (DESIGN.md v2, 6.1), wraps from 768 px. Put it
 * on a `FadeRow`, whose edge fades follow the scroll; the md variant drops its server fade.
 */
export const filterScrollClass =
  'flex gap-2 overflow-x-auto scrollbar-none md:flex-wrap md:overflow-visible md:[mask-image:none]'

/** A long row with a fixed end fade, for rows that cannot be a FadeRow (a tablist). */
export const filterRowClass = cx(filterScrollClass, 'scroll-fade-x')

/**
 * The list classes of a row: a segment group or pills, wrapping when short. In a wrapping
 * segment group the tabs grow to fill each line, so the group stays one even block.
 */
export function filterListClass(look: FilterLook, surface: FilterSurface, wraps: boolean) {
  if (look === 'segment') {
    return segmentGroupClass(surface, wraps ? 'flex-wrap' : 'scrollbar-none overflow-x-auto')
  }
  return wraps ? filterWrapClass : filterRowClass
}

type LabelProps = { team?: string; count?: number; selected: boolean; children: ReactNode }

/** Team dot before the label and the count after it as meta. */
export function FilterLabel({ team, count, selected, children }: LabelProps) {
  return (
    <>
      {team && <TeamDot slug={team} onDark={selected} />}
      <span>{children}</span>
      {count !== undefined && (
        <span className={cx('type-meta tabular-nums', selected ? 'text-on-dark-muted' : '')}>
          {count}
        </span>
      )}
    </>
  )
}

export type FilterOption = {
  href: string
  label: string
  selected: boolean
  /** Team slug for the colour dot. */
  team?: string
  count?: number
}

type FilterLinksProps = {
  /** Accessible name of the navigation, such as „Týmy". */
  label: string
  options: FilterOption[]
  look?: FilterLook
  surface?: FilterSurface
  className?: string
}

/**
 * Filter as plain links, rendered on the server. The active one has `aria-current="page"`. A
 * short row wraps (`rowWraps`); a long row of pills scrolls on a FadeRow.
 */
export function FilterLinks({
  label,
  options,
  look = 'pill',
  surface = 'light',
  className,
}: FilterLinksProps) {
  const wraps = rowWraps(options.length)
  const items = options.map((option) => (
    <li key={option.href} className={cx('flex', wraps && look === 'segment' && 'grow')}>
      <Link
        href={option.href}
        aria-current={option.selected ? 'page' : undefined}
        className={filterClass({
          selected: option.selected,
          look,
          surface,
          className: wraps && look === 'segment' ? 'grow' : undefined,
        })}
      >
        <FilterLabel team={option.team} count={option.count} selected={option.selected}>
          {option.label}
        </FilterLabel>
      </Link>
    </li>
  ))

  return (
    <nav aria-label={label} className={cx(scrollFrameClass, className)}>
      {look === 'pill' && !wraps ? (
        <FadeRow className={filterScrollClass}>{items}</FadeRow>
      ) : (
        <ul className={filterListClass(look, surface, wraps)}>{items}</ul>
      )}
    </nav>
  )
}

type FilterButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  pressed: boolean
  look?: FilterLook
  team?: string
  count?: number
  className?: string
}

/** A toggle in the filter look, with `aria-pressed`. */
export function FilterButton({
  pressed,
  look = 'pill',
  team,
  count,
  className,
  children,
  type = 'button',
  ...props
}: FilterButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={filterClass({ selected: pressed, look, className })}
      {...props}
    >
      <FilterLabel team={team} count={count} selected={pressed}>
        {children}
      </FilterLabel>
    </button>
  )
}
