import Link from 'next/link'

import { cx } from '@/lib/cx'

export type FilterOption = { href: string; label: string; selected: boolean }

type FilterLinksProps = {
  /** Accessible name of the navigation, e.g. „Týmy". */
  label: string
  options: FilterOption[]
}

const optionClass =
  'text-button underline-offset-[6px] decoration-2 hover:underline hover:decoration-ink/40'
const activeClass = 'underline decoration-club-green hover:decoration-club-green'

/** A filter option, link or tab: the selected one is underlined in club green. */
export function filterOptionClass(selected: boolean): string {
  return cx(optionClass, selected && activeClass)
}

/** Filter as plain links, rendered on the server. The active one is underlined in club green. */
export function FilterLinks({ label, options }: FilterLinksProps) {
  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap gap-x-6 gap-y-4">
        {options.map((option) => (
          <li key={option.href}>
            <Link
              href={option.href}
              aria-current={option.selected ? 'page' : undefined}
              className={filterOptionClass(option.selected)}
            >
              {option.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
