import { Fragment } from 'react'

/** Abbreviated table heading, e.g. „#" for Pořadí. The title gives the full word. */
export function Abbr({ short, title }: { short: string; title: string }) {
  return (
    <abbr title={title} className="no-underline">
      {short}
    </abbr>
  )
}

type ColumnHeadProps = {
  short: string
  full: string
  /** Keep the letter on every width (a column too narrow for the word); the legend explains it. */
  letterOnly?: boolean
}

/**
 * Table heading that is a letter below 640 px and the full word from 640 px (DESIGN.md v2, 7,
 * Tabulka soutěže). Screen readers always hear the full word; sighted users read the letter in
 * the `TableLegend` under the table. The `sr-only` word is absolutely positioned, so the
 * scrolling frame around the table needs `relative` (otherwise it can widen the page).
 */
export function ColumnHead({ short, full, letterOnly = false }: ColumnHeadProps) {
  return (
    <>
      <span aria-hidden="true" className={letterOnly ? undefined : 'sm:hidden'}>
        {short}
      </span>
      <span className={letterOnly ? 'sr-only' : 'sr-only sm:not-sr-only'}>{full}</span>
    </>
  )
}

export type LegendItem = { short: string; full: string }

/**
 * Visible key to the letters in a table heading („Z zápasy · B body"), 14 px ink-500, so nobody
 * needs a tooltip on a touch screen. Hidden from screen readers, which get the full words from
 * the headings.
 */
export function TableLegend({ items, className }: { items: LegendItem[]; className?: string }) {
  return (
    <p aria-hidden="true" className={className}>
      {items.map((item, index) => (
        <Fragment key={item.short}>
          {index > 0 && ' · '}
          <span className="whitespace-nowrap">
            <span className="font-bold text-ink-900">{item.short}</span>{' '}
            {item.full.toLocaleLowerCase('cs')}
          </span>
        </Fragment>
      ))}
    </p>
  )
}
