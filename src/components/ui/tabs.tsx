'use client'

import { useRef, type KeyboardEvent } from 'react'

import {
  filterClass,
  FilterLabel,
  filterListClass,
  rowWraps,
  scrollFrameClass,
  type FilterLook,
  type FilterSurface,
} from '@/components/ui/filter'
import { tabId, tabPanelId } from '@/components/ui/tab-ids'
import { cx } from '@/lib/cx'

export type TabItem = {
  id: string
  label: string
  /** Team slug for the colour dot. */
  team?: string
  count?: number
}

type TabsProps = {
  /** Accessible name of the tablist, such as „Vyber tým". */
  label: string
  /** Prefix of the tab and panel ids; panels use `tabPanelProps(idPrefix, item.id)`. */
  idPrefix: string
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  look?: FilterLook
  surface?: FilterSurface
  className?: string
}

/**
 * Content switcher in the filter look (DESIGN.md v2, 7, Filtry a záložky): `role="tablist"`,
 * `aria-selected`, roving tab index, arrow keys, Home and End. Selection follows focus.
 */
export function Tabs({
  label,
  idPrefix,
  items,
  value,
  onChange,
  look = 'segment',
  surface = 'light',
  className,
}: TabsProps) {
  const listRef = useRef<HTMLDivElement>(null)

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = items.length - 1
    const next =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return

    event.preventDefault()
    onChange(items[next].id)
    listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]?.focus()
  }

  // A short row wraps on phones (the home team switcher); tabs of a wrapping segment group grow
  // to fill each line.
  const wraps = rowWraps(items.length)
  const grow = wraps && look === 'segment' ? 'grow' : undefined

  return (
    <div className={cx(scrollFrameClass, className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        className={filterListClass(look, surface, wraps)}
      >
        {items.map((item, index) => {
          const selected = item.id === value
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={tabId(idPrefix, item.id)}
              aria-selected={selected}
              // Only the selected tab's panel is rendered: point at it from that tab alone, so
              // no aria-controls names an id missing from the page.
              aria-controls={selected ? tabPanelId(idPrefix, item.id) : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(item.id)}
              onKeyDown={(event) => onKeyDown(event, index)}
              className={filterClass({ selected, look, surface, className: grow })}
            >
              <FilterLabel team={item.team} count={item.count} selected={selected}>
                {item.label}
              </FilterLabel>
            </button>
          )
        })}
      </div>
    </div>
  )
}
