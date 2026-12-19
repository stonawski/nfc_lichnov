import Link from 'next/link'
import type { ReactNode } from 'react'

import { SocialIcon } from '@/components/ui/social-icon'
import { club, clubEmailHref, clubMapUrl, clubPhoneHref } from '@/config/club'
import {
  contactLink,
  footerClubNav,
  footerExploreNav,
  legalLinks,
  socialLinks,
  type NavLink,
} from '@/config/navigation'
import { cx } from '@/lib/cx'

const NEW_WINDOW = ' (otevře se v novém okně)'

/** 16 px / 600 on-dark-muted, 44 × 44 px target at least („Areál"); hover white, 2 px right. */
const linkClass = cx(
  'inline-flex min-h-11 min-w-11 items-center text-[1rem] font-semibold text-on-dark-muted focus-visible:outline-white',
  'motion-safe:transition motion-safe:duration-200 motion-safe:ease-out hover:text-white motion-safe:hover:translate-x-0.5',
)

/** Links in the bottom meta line: 12 px on-dark-subtle, 44 px target, hover white. */
const metaLinkClass =
  'inline-flex min-h-11 min-w-11 items-center hover:text-white focus-visible:outline-white'

function Column({
  id,
  label,
  className,
  children,
}: {
  id: string
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="type-eyebrow text-on-dark-muted">
        {label}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  )
}

function LinkList({ links }: { links: NavLink[] }) {
  return (
    <ul>
      {links.map((link) => (
        <li key={link.href}>
          {link.external ? (
            <a href={link.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {link.label}
              <span className="sr-only">{NEW_WINDOW}</span>
            </a>
          ) : (
            <Link href={link.href} className={linkClass}>
              {link.label}
            </Link>
          )}
        </li>
      ))}
    </ul>
  )
}

/**
 * DESIGN.md v2, 7 (Patička): brand-900 with a 115° fade into brand-950 and one blurred brand-900
 * spot top right; three columns split by white /14 lines from 1024 px; the „NFC Lichnov"
 * wordmark as decoration; a meta line at the bottom.
 */
export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative isolate overflow-hidden bg-brand-900 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-115 from-brand-900 from-40% to-brand-950"
      />
      <div
        aria-hidden="true"
        className="absolute -top-40 -right-24 -z-10 h-96 w-[640px] rounded-full bg-brand-900 blur-[96px]"
      />

      <div className="mx-auto max-w-[1460px] px-5 pt-14 pb-6 sm:px-8 sm:pt-16 lg:px-10 lg:pt-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-0">
          <Column id="paticka-klub" label="Klub" className="lg:pr-12">
            <LinkList links={footerClubNav} />
          </Column>

          <Column
            id="paticka-objevuj"
            label="Objevuj"
            className="lg:border-l lg:border-white/14 lg:px-12"
          >
            <LinkList links={footerExploreNav} />
          </Column>

          <Column
            id="paticka-kontakt"
            label="Kontakt"
            className="sm:col-span-2 lg:col-span-1 lg:border-l lg:border-white/14 lg:pl-12"
          >
            <p className="text-[1rem] font-bold">{club.legalName}</p>
            <address className="mt-2 type-small text-on-dark-muted not-italic">
              {club.address.street}, {club.address.zip} {club.address.city}
              <br />
              IČO: {club.ico}
            </address>
            <ul className="mt-2">
              <li>
                <a href={clubEmailHref} className={linkClass}>
                  {club.email}
                </a>
              </li>
              <li>
                <a href={clubPhoneHref} className={cx(linkClass, 'tabular-nums')}>
                  {club.phone}
                </a>
              </li>
              <li>
                <a
                  href={clubMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Zobrazit na Mapy.cz
                  <span className="sr-only">{NEW_WINDOW}</span>
                </a>
              </li>
              <li>
                <Link href={contactLink.href} className={linkClass}>
                  Všechny kontakty
                </Link>
              </li>
            </ul>

            <p className="mt-6 type-eyebrow text-on-dark-muted">Sledujte nás</p>
            <ul className="mt-3 flex items-center gap-3">
              {socialLinks.map((link) => (
                <li key={link.network}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-white/16 bg-white/6 text-white hover:bg-white/12 focus-visible:outline-white motion-safe:transition motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5"
                  >
                    <SocialIcon network={link.network} size={20} />
                    <span className="sr-only">
                      {link.label}
                      {NEW_WINDOW}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Column>
        </div>

        <p
          aria-hidden="true"
          className="mt-20 translate-x-[2vw] text-right type-wordmark whitespace-nowrap sm:mt-24 lg:mt-32 lg:translate-x-[3vw]"
        >
          {club.shortName}
        </p>

        <div className="mt-12 flex flex-col gap-x-6 type-meta text-on-dark-subtle sm:flex-row sm:items-center sm:justify-between lg:mt-16">
          <div className="flex flex-col gap-x-6 sm:flex-row sm:flex-wrap sm:items-center">
            <p className="flex min-h-11 items-center">
              © {year} {club.legalName}
            </p>
            <ul className="flex flex-wrap gap-x-6">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={metaLinkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <a href="https://spacekf.com" className={metaLinkClass}>
            Web: spacekf.com
          </a>
        </div>
      </div>
    </footer>
  )
}
