import type { Metadata } from 'next'

import { ButtonLink } from '@/components/button'
import { GeneralPartnerCard, PartnerCard } from '@/components/club/partner-cards'
import { Container } from '@/components/container'
import { PageHeader } from '@/components/page-header'
import { partnersByTier } from '@/config/partners'
import { clubLeads, supportCall } from '@/content/club'

export const metadata: Metadata = {
  title: 'Partneři',
  description: 'Partneři a sponzoři, kteří podporují fotbal v Lichnově a NFC Lichnov.',
}

const SUPPORT_ID = 'podporit-klub'

export default function PartnersPage() {
  return (
    <>
      <PageHeader eyebrow="Klub" title="Partneři" lead={clubLeads.partners} />

      <Container className="space-y-14 pb-16 md:space-y-20 md:pb-24">
        {partnersByTier().map((group) => {
          const headingId = `partneri-${group.tier}`
          return (
            <section key={group.tier} aria-labelledby={headingId}>
              <h2 id={headingId} className="text-display-md text-forest">
                {group.label}
              </h2>
              {group.tier === 'general' ? (
                <ul className="mt-6 space-y-4">
                  {group.partners.map((partner) => (
                    <li key={partner.name}>
                      <GeneralPartnerCard partner={partner} />
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {group.partners.map((partner) => (
                    <li key={partner.name}>
                      <PartnerCard partner={partner} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </Container>

      <section aria-labelledby={SUPPORT_ID} className="bg-forest text-paper">
        <Container className="py-16 md:py-20">
          <h2 id={SUPPORT_ID} className="text-display-md">
            {supportCall.title}
          </h2>
          <p className="mt-3 max-w-[60ch] text-body-lg text-paper/80">{supportCall.text}</p>
          <ButtonLink href="/kontakt" variant="paper" chevron className="mt-8">
            Ozvěte se
          </ButtonLink>
        </Container>
      </section>
    </>
  )
}
