import Link from 'next/link'

import { Crest } from '@/components/ui/crest'
import { club } from '@/config/club'

/**
 * The club crest and name linking home (DESIGN.md v2, 4): crest 40 px, 48 px from 640 px, and
 * „NFC Lichnov" 16 px / 800 from 640 px. In the header and at the top of the mobile menu.
 */
export function HomeLink() {
  return (
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-3 rounded-full pr-2">
      <Crest name={club.shortName} src="/brand/logo.svg" className="size-10 sm:size-12" eager />
      <span className="text-[16px] leading-none font-extrabold tracking-[-0.03em] text-brand-900 max-sm:sr-only">
        {club.shortName}
      </span>
    </Link>
  )
}
