import type { ComponentPropsWithoutRef } from 'react'

import { cx } from '@/lib/cx'

type ContainerProps = ComponentPropsWithoutRef<'div'> & {
  as?: 'div' | 'section' | 'article' | 'header' | 'footer' | 'nav'
}

/** Page width: max 1280px, 20px side padding on mobile, 40px from 768px. */
export function Container({ as: Tag = 'div', className, ...props }: ContainerProps) {
  return <Tag className={cx('mx-auto w-full max-w-[1280px] px-5 md:px-10', className)} {...props} />
}
