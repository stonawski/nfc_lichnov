import type { ReactNode } from 'react'

import { SiteChrome } from '@/components/site-chrome'

// The header's team list (Supabase) is part of every page: refresh pages at least hourly.
export const revalidate = 3600

/** Public site: every page except /admin. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteChrome>{children}</SiteChrome>
}
