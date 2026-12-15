import Image from 'next/image'
import Link from 'next/link'

import { Container } from '@/components/container'
import { DesktopNav } from '@/components/desktop-nav'
import { SocialIcon } from '@/components/icons'
import { MobileMenu } from '@/components/mobile-menu'
import { NavLabel } from '@/components/nav-label'
import { club } from '@/config/club'
import { eshopLink, getMainNav, socialLinks } from '@/config/navigation'
import { getNavTeams } from '@/lib/teams'

/**
 * DESIGN.md section 6 (Header): forest, 4px club green bar on top, sticky, static logo
 * 56px (44px below 1024px). The team list comes from Supabase, cached for an hour.
 */
export async function SiteHeader() {
  const nav = getMainNav(await getNavTeams())

  return (
    <header className="sticky top-0 z-40 border-t-4 border-club-green bg-forest text-paper">
      <Container className="flex h-16 items-center lg:h-20">
        <Link href="/" className="mr-10 flex shrink-0 items-center gap-3 xl:mr-12">
          <Image
            src="/brand/logo.svg"
            alt=""
            width={56}
            height={56}
            className="size-11 lg:size-14"
          />
          {/* Between 1024 and 1159px the full desktop row does not fit with the wordmark,
              so it is visually hidden there (still the link's name for screen readers). */}
          <span className="text-[20px] leading-none font-bold lg:text-[22px] lg:max-[1160px]:sr-only">
            {club.shortName}
          </span>
        </Link>

        <DesktopNav items={nav} />

        <div className="ml-auto hidden items-center lg:flex">
          <ul className="flex items-center">
            {socialLinks.map((link) => (
              <li key={link.network}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-11 items-center justify-center hover:bg-forest-2"
                >
                  <SocialIcon network={link.network} size={18} />
                  <span className="sr-only">{link.label} (otevře se v novém okně)</span>
                </a>
              </li>
            ))}
          </ul>
          <span aria-hidden="true" className="mx-3 h-6 w-px bg-paper" />
          <a
            href={eshopLink.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-11 items-center text-[17px] leading-none font-bold uppercase"
          >
            <NavLabel active={false}>{eshopLink.label}</NavLabel>
            <span className="sr-only"> (otevře se v novém okně)</span>
          </a>
        </div>

        <MobileMenu items={nav} />
      </Container>
    </header>
  )
}
