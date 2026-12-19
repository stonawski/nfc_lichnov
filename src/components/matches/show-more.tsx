'use client'

import { ChevronDown } from 'lucide-react'
import { Children, type ReactNode, isValidElement, useId, useState } from 'react'

import { buttonClass } from '@/components/ui/button'
import { cx } from '@/lib/cx'

type ShowMoreProps = {
  /** One element per list item, rendered on the server. */
  children: ReactNode
  /** How many items show before „Zobrazit další". */
  initial: number
  /** Layout of the list, such as the card grid. */
  className?: string
}

/**
 * A list that shows its first `initial` items and a light md button „Zobrazit další (n)" with
 * ChevronDown under it (DESIGN.md v2, 7, Karta zápasu). Every item is in the HTML; the hidden ones
 * carry the `hidden` attribute until the button opens them.
 */
export function ShowMore({ children, initial, className }: ShowMoreProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const items = Children.toArray(children)
  const hiddenCount = items.length - initial

  return (
    <>
      <ul id={id} className={className}>
        {items.map((item, index) => (
          <li
            key={isValidElement(item) && item.key !== null ? item.key : index}
            hidden={!open && index >= initial}
            className="flex flex-col"
          >
            {item}
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((value) => !value)}
            className={buttonClass('light', 'md')}
          >
            {open ? 'Zobrazit méně' : `Zobrazit další (${hiddenCount})`}
            <ChevronDown
              size={20}
              aria-hidden="true"
              className={cx(
                'shrink-0 motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out',
                open && 'rotate-180',
              )}
            />
          </button>
        </div>
      )}
    </>
  )
}
