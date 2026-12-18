import type { ComponentPropsWithoutRef } from 'react'

import { cx } from '@/lib/cx'

type ContainerProps = ComponentPropsWithoutRef<'div'> & {
  as?: 'div' | 'section' | 'article' | 'header' | 'footer' | 'nav'
  /** default 1240 px; narrow 1180 px for tables, statistics and the home gallery. */
  width?: 'default' | 'narrow'
}

/**
 * Content width (DESIGN.md v2, 6.1): 20 px side padding, 32 px from 768 px. Text columns add
 * `max-w-[70ch]` on the text itself. The nav bar, footer and e-shop set their own wider widths.
 */
export function Container({
  as: Tag = 'div',
  width = 'default',
  className,
  ...props
}: ContainerProps) {
  return (
    <Tag
      className={cx(
        'mx-auto w-full px-5 md:px-8',
        width === 'default' ? 'max-w-[1240px]' : 'max-w-[1180px]',
        className,
      )}
      {...props}
    />
  )
}
