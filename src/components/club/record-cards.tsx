import { CalendarDays, Goal, type LucideIcon, Users } from 'lucide-react'

import type { ClubRecords } from '@/lib/club-view'
import { cx } from '@/lib/cx'
import { plural, pluralForm, type PluralForms } from '@/lib/plural'

const GOAL_FORMS: PluralForms = ['gól', 'góly', 'gólů']
const MATCH_FORMS: PluralForms = ['zápas', 'zápasy', 'zápasů']
const SEASON_FORMS: PluralForms = ['ročník', 'ročníky', 'ročníků']

/** Grid of the record cards and of their skeleton: 1 column, 3 from 768 px. */
export const recordGridClass = 'grid gap-4 md:grid-cols-3 lg:gap-6'

type RecordCardProps = {
  icon: LucideIcon
  eyebrow: string
  value: number
  /** What the number counts, after it in small type: „zápasů". */
  unit: string
  /** The record holder or the span of seasons, subtitle. */
  label: string
  detail: string
  dark?: boolean
}

/**
 * A record of the club (DESIGN.md v2, 7, Klubové stránky, StatCard): card with a sand-200 border,
 * radius xl (lg below 640 px), an icon tile 48 px (brand-50 / brand-700, radius md), the eyebrow,
 * the number in the figure style with its unit, the holder as subtitle and one small line. `dark`
 * is the first card of the row, brand-900 like the first team card.
 */
function RecordCard({
  icon: Icon,
  eyebrow,
  value,
  unit,
  label,
  detail,
  dark = false,
}: RecordCardProps) {
  return (
    <div
      className={cx(
        'flex h-full flex-col rounded-lg p-6 sm:rounded-xl md:p-8',
        dark ? 'bg-brand-900 text-white shadow-lg' : 'border border-sand-200 bg-card',
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <p className={cx('type-eyebrow', dark ? 'text-mint' : 'text-brand-600')}>{eyebrow}</p>
        <span
          aria-hidden="true"
          className={cx(
            'inline-flex size-12 shrink-0 items-center justify-center rounded-md',
            dark ? 'bg-white/10 text-white' : 'bg-brand-50 text-brand-700',
          )}
        >
          <Icon size={24} />
        </span>
      </div>
      <p className="mt-8 md:mt-10">
        <span className={cx('type-figure tabular-nums', dark ? 'text-white' : 'text-brand-900')}>
          {value}
        </span>
        <span
          className={cx('ml-2 type-small font-bold', dark ? 'text-on-dark-muted' : 'text-ink-500')}
        >
          {unit}
        </span>
      </p>
      <p className={cx('mt-2 type-subtitle tabular-nums', dark ? 'text-white' : 'text-brand-900')}>
        {label}
      </p>
      <p className={cx('mt-1 type-small', dark ? 'text-on-dark-muted' : 'text-ink-500')}>
        {detail}
      </p>
    </div>
  )
}

/**
 * The three records of /klub/statistiky, also on /klub/historie: most matches, top scorer and
 * the number of seasons in „Minuty pravdy". A record without a holder (nobody above 0) is left
 * out; check `hasRecords` first and show the empty state when none is left.
 */
export function RecordCards({ records }: { records: ClubRecords }) {
  const { matches, goals, seasons } = records
  return (
    <ul className={recordGridClass}>
      {matches && (
        <li>
          <RecordCard
            dark
            icon={Users}
            eyebrow="Nejvíce zápasů"
            value={matches.value}
            unit={pluralForm(matches.value, MATCH_FORMS)}
            label={matches.name}
            detail={`${plural(matches.other, GOAL_FORMS)} za klub`}
          />
        </li>
      )}
      {goals && (
        <li>
          <RecordCard
            icon={Goal}
            eyebrow="Nejlepší střelec"
            value={goals.value}
            unit={pluralForm(goals.value, GOAL_FORMS)}
            label={goals.name}
            detail={`${plural(goals.other, MATCH_FORMS)} za klub`}
          />
        </li>
      )}
      {seasons && (
        <li>
          <RecordCard
            icon={CalendarDays}
            eyebrow="Minuty pravdy"
            value={seasons.count}
            unit={pluralForm(seasons.count, SEASON_FORMS)}
            label={`${seasons.first} až ${seasons.last}`}
            detail="Ročníky mužů v archivu klubu"
          />
        </li>
      )}
    </ul>
  )
}

/** True when `RecordCards` would show at least one card. */
export function hasRecords({ matches, goals, seasons }: ClubRecords): boolean {
  return Boolean(matches || goals || seasons)
}
