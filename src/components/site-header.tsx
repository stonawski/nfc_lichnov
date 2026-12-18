import { DesktopNav } from '@/components/desktop-nav'
import { HomeLink } from '@/components/home-link'
import { MobileMenu } from '@/components/mobile-menu'
import { ButtonLink } from '@/components/ui/button'
import { contactLink, getMainNav } from '@/config/navigation'
import { getNavTeams } from '@/lib/teams'

/**
 * DESIGN.md v2, 7 (Header): a floating frosted bar, sticky. 12 px around it (20 px sideways and
 * 16 px on top from 640 px), so it takes 84 / 88 px in the flow; heroes move up by that much to
 * run their photo under it. The team list comes from Supabase, cached for an hour.
 */
export async function SiteHeader() {
  const nav = getMainNav(await getNavTeams())

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex h-18 max-w-[1210px] items-center gap-4 rounded-lg border border-white/80 bg-card/90 px-3 shadow-nav backdrop-blur-2xl hover:shadow-soft motion-safe:animate-header-enter motion-safe:transition-shadow motion-safe:duration-200 motion-safe:ease-out sm:px-4">
        <HomeLink />
        <DesktopNav items={nav} />
        {/* A wrapper hides it: the button's own inline-flex would win over `hidden`. */}
        <div className="ml-auto hidden lg:block">
          <ButtonLink href={contactLink.href} size="sm">
            {contactLink.label}
          </ButtonLink>
        </div>
        <MobileMenu items={nav} />
      </div>
    </header>
  )
}
