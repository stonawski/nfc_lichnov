import { ArrowRight, Mail } from 'lucide-react'
import type { Metadata } from 'next'

import { DarkPanel } from '@/components/club/dark-panel'
import { GeneralPartnerCard, PartnerCard } from '@/components/club/partner-cards'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { fullRowPartners, partnersByTier } from '@/config/partners'
import { clubLeads, supportCall } from '@/content/club'
import { contactFormHref, contactTopicMailto } from '@/content/contact'

export const metadata: Metadata = {
  title: 'Partneři',
  alternates: { canonical: '/klub/partneri' },
  description: 'Partneři a sponzoři, kteří podporují fotbal v Lichnově a NFC Lichnov.',
}

const GENERAL_ID = 'generalni-partner'
const PARTNERS_ID = 'partneri-klubu'
const SUPPORT_ID = 'podporit-klub'

export default function PartnersPage() {
  const groups = partnersByTier()
  const general = groups.find((group) => group.tier === 'general')
  const others = groups.filter((group) => group.tier !== 'general')

  return (
    <>
      <PageHeader eyebrow="Partneři" title="Partneři" accent="klubu." lead={clubLeads.partners} />

      {/* No surface of its own: below 1024 px the hero photo runs on behind the first card. */}
      <Container className="pb-16 md:pb-24">
        {general ? (
          <section aria-labelledby={GENERAL_ID}>
            <h2 id={GENERAL_ID} className="sr-only">
              {general.label}
            </h2>
            <ul className="grid gap-4">
              {general.partners.map((partner) => (
                <li key={partner.name}>
                  <GeneralPartnerCard partner={partner} label={general.label} />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          groups.length === 0 && (
            <EmptyState title="Seznam partnerů chystáme">
              Partnery klubu tady brzy představíme.
            </EmptyState>
          )
        )}
      </Container>

      {others.length > 0 && (
        <section aria-labelledby={PARTNERS_ID} className="bg-sand-100 py-16 md:py-24">
          <Container>
            <SectionHeading
              id={PARTNERS_ID}
              eyebrow="Podporují nás"
              title="Fotbal v Lichnově"
              accent="podporují."
            />
            <div className="mt-8 flex flex-col gap-12 md:gap-16">
              {others.map((group) => {
                const headingId = `partneri-${group.tier}`
                const fullRow = fullRowPartners(group.partners)
                return (
                  <section key={group.tier} aria-labelledby={headingId}>
                    <h3 id={headingId} className="type-h3 text-brand-900">
                      {group.label}
                    </h3>
                    {/* Below 768 px banner logos take both columns; dense flow fills the gaps. */}
                    <ul className="mt-6 grid grid-flow-row-dense grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
                      {group.partners.map((partner) => (
                        <li
                          key={partner.name}
                          className={fullRow.has(partner.name) ? 'col-span-2 md:col-span-1' : ''}
                        >
                          <PartnerCard partner={partner} />
                        </li>
                      ))}
                    </ul>
                  </section>
                )
              })}
            </div>
          </Container>
        </section>
      )}

      <section aria-labelledby={SUPPORT_ID} className="bg-white py-16 md:py-24">
        <Container>
          <DarkPanel
            id={SUPPORT_ID}
            eyebrow="Spolupráce"
            title={supportCall.title}
            accent={supportCall.accent}
            text={<p>{supportCall.text}</p>}
            actions={
              <>
                <ButtonLink
                  href={contactFormHref('spoluprace')}
                  variant="on-dark"
                  iconEnd={ArrowRight}
                >
                  Ozvěte se
                </ButtonLink>
                <ButtonLink
                  href={contactTopicMailto('spoluprace')}
                  variant="ghost"
                  iconStart={Mail}
                >
                  Napsat e-mail
                </ButtonLink>
              </>
            }
          />
        </Container>
      </section>
    </>
  )
}
