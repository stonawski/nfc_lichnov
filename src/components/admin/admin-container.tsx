import type { ComponentPropsWithoutRef } from 'react'

import { cx } from '@/lib/cx'

/** Admin page width: 1100px, 20px side padding on mobile, 32px from 768px. */
export function AdminContainer({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cx('mx-auto w-full max-w-[1100px] px-5 md:px-8', className)} {...props} />
}
