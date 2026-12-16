import { cx } from '@/lib/cx'

export type ClubFact = {
  value: number
  /** Small label after the number, e.g. „týmů". */
  label: string
}

type ClubFactsProps = {
  facts: ClubFact[]
  /** Accessible name of the list, e.g. „Klub v číslech". */
  'aria-label': string
  className?: string
}

/**
 * Facts row on /klub: big numbers in Figtree 900 (`text-figure`) with a short club
 * green bar above and a small label below. Two columns on phones, four from 768px.
 */
export function ClubFacts({ facts, 'aria-label': label, className }: ClubFactsProps) {
  return (
    <ul
      aria-label={label}
      className={cx('grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4', className)}
    >
      {facts.map((fact) => (
        <li
          key={fact.label}
          className="before:mb-4 before:block before:h-1 before:w-10 before:bg-club-green"
        >
          <span className="block text-figure text-forest">{fact.value}</span>
          <span className="mt-2 block text-small text-ink/70">{fact.label}</span>
        </li>
      ))}
    </ul>
  )
}
