import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/button'
import { club, clubEmailHref, clubMapUrl, clubPhoneHref } from '@/config/club'

const linkClass =
  'underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current'

function Item({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-eyebrow text-ink/70">{label}</dt>
      <dd className="mt-3">{children}</dd>
    </div>
  )
}

/** Club contact on /klub: address with a map link, e-mail, phone and IČO from `config/club`. */
export function ClubContact() {
  return (
    <>
      <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <Item label="Adresa">
          <address className="not-italic">
            {club.address.street}
            <br />
            <span className="whitespace-nowrap">{club.address.zip}</span> {club.address.city}
          </address>
          <ButtonLink href={clubMapUrl} external variant="link" className="mt-3">
            Otevřít na Mapy.cz
          </ButtonLink>
        </Item>
        <Item label="E-mail">
          <a href={clubEmailHref} className={linkClass}>
            {club.email}
          </a>
        </Item>
        <Item label="Telefon">
          <a href={clubPhoneHref} className={`${linkClass} whitespace-nowrap tabular-nums`}>
            {club.phone}
          </a>
        </Item>
        <Item label="IČO">
          <span className="tabular-nums">{club.ico}</span>
        </Item>
      </dl>
      <ButtonLink href="/kontakt" chevron className="mt-10">
        Napsat nám
      </ButtonLink>
    </>
  )
}
