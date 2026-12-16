import Image from 'next/image'

import { cx } from '@/lib/cx'

/**
 * DESIGN.md section 5: a photo slot without a photo is a forest surface with the club crest at
 * 8 % in the bottom right corner. Never a grey box, never a camera icon. Fills its positioned
 * parent.
 */
export function PhotoFallback({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cx('absolute inset-0 overflow-hidden bg-forest', className)}>
      <Image
        src="/brand/nfc-logo-mono-light.png"
        alt=""
        width={1024}
        height={1024}
        sizes="240px"
        className="absolute right-[6%] bottom-[8%] h-[55%] w-auto opacity-[0.08]"
      />
    </div>
  )
}
