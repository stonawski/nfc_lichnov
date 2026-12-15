import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'
import { SocialIcon } from '@/components/icons'
import { club, clubEmailHref, clubMapUrl, clubPhoneHref } from '@/config/club'
import { footerClubNav, socialLinks } from '@/config/navigation'

const linkClass =
  'underline decoration-transparent decoration-2 underline-offset-4 hover:decoration-club-green'

const NEW_WINDOW = ' (otevře se v novém okně)'

function Column({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-eyebrow text-paper/70">
        {label}
      </h2>
      <ul className="mt-5 space-y-3">{children}</ul>
    </section>
  )
}

/** DESIGN.md section 6 (Patička): forest, forest-2 top line, logo 64px, three columns. */
export function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-forest-2 bg-forest text-paper">
      <Container className="pt-14 pb-8 lg:pt-16">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] lg:gap-10">
          <div>
            <Image src="/brand/logo.svg" alt="" width={64} height={64} className="size-16" />
            <p className="mt-5 text-[18px] font-bold">{club.legalName}</p>
            <address className="mt-2 text-small text-paper/80 not-italic">
              {club.address.street}
              <br />
              {club.address.zip} {club.address.city}
              <br />
              IČO: {club.ico}
            </address>
            <ButtonLink href={clubMapUrl} external variant="link" className="mt-5">
              Zobrazit na Mapy.cz
            </ButtonLink>
          </div>

          <Column id="paticka-klub" label="Klub">
            {footerClubNav.map((link) => (
              <li key={link.href}>
                {link.external ? (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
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
          </Column>

          <Column id="paticka-kontakt" label="Kontakt">
            <li>
              <a href={clubEmailHref} className={linkClass}>
                {club.email}
              </a>
            </li>
            <li>
              <a href={clubPhoneHref} className={`${linkClass} tabular-nums`}>
                {club.phone}
              </a>
            </li>
          </Column>

          <Column id="paticka-socialni-site" label="Sledujte nás">
            {socialLinks.map((link) => (
              <li key={link.network}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-3 ${linkClass}`}
                >
                  <SocialIcon network={link.network} size={18} />
                  {link.label}
                  <span className="sr-only">{NEW_WINDOW}</span>
                </a>
              </li>
            ))}
          </Column>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-forest-2 pt-6 text-small text-paper/70 sm:flex-row sm:justify-between">
          <p>
            © {year} {club.legalName}
          </p>
          <p>
            <a href="https://spacekf.com" className={linkClass}>
              Web: spacekf.com
            </a>
          </p>
        </div>
      </Container>
    </footer>
  )
}
