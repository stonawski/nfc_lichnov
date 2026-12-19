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
 *
 * The bar is a size container named `bar`. The nav, the Kontakt button, the menu button and the
 * menu dialog switch at `@min-[59.375rem]/bar`: the query measures the content box, 950 px at
 * the default text size when the window is 1024 px (984 px bar minus padding and border), where
 * `lg:` switched before. It is in rem, so with an enlarged text the menu button stays until the
 * nav fits.
 */
export async function SiteHeader() {
  const nav = getMainNav(await getNavTeams())

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="@container/bar mx-auto flex h-18 max-w-[1210px] items-center gap-4 rounded-lg border border-white/80 bg-card/90 px-3 shadow-nav backdrop-blur-2xl hover:shadow-soft motion-safe:animate-header-enter motion-safe:transition-shadow motion-safe:duration-200 motion-safe:ease-out sm:px-4">
        <HomeLink />
        <DesktopNav items={nav} />
        {/* A wrapper hides it: the button's own inline-flex would win over `hidden`. */}
        <div className="ml-auto hidden @min-[59.375rem]/bar:block">
          <ButtonLink href={contactLink.href} size="sm">
            {contactLink.label}
          </ButtonLink>
        </div>
        <MobileMenu items={nav} />
      </div>
    </header>
  )
}
