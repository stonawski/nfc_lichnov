import Link from 'next/link'

import { Crest } from '@/components/ui/crest'
import { club } from '@/config/club'

/**
 * The club crest and name linking home (DESIGN.md v2, 4): crest 40 px, 48 px from 640 px, and
 * „NFC Lichnov" 16 px / 800 on every width (club decision, Dec 2026: the name shows on phones
 * too). In the header and at the top of the mobile menu. Where the bar is narrow (an enlarged
 * text on a phone) the name breaks into two lines instead of pushing the menu button out; once
 * the nav fits the bar it never shrinks.
 */
export function HomeLink() {
  return (
    <Link
      href="/"
      className="flex min-h-11 min-w-0 items-center gap-3 rounded-full pr-2 @min-[59.375rem]/bar:shrink-0"
    >
      <Crest name={club.shortName} src="/brand/logo.svg" className="size-10 sm:size-12" eager />
      <span className="min-w-0 text-[1rem] leading-none font-extrabold tracking-[-0.03em] text-brand-900">
        {club.shortName}
      </span>
    </Link>
  )
}
