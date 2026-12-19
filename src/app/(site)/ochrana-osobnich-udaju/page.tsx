import { Mail, ShieldCheck, UsersRound } from 'lucide-react'
import type { Metadata } from 'next'

import { LegalContents, LegalSections } from '@/components/legal/legal-document'
import { Container } from '@/components/ui/container'
import { InfoTile } from '@/components/ui/info-tile'
import { PageHeader } from '@/components/ui/page-header'
import { privacyLink } from '@/config/navigation'
import { privacyHero, privacySections, privacySummary } from '@/content/legal'

export const metadata: Metadata = {
  title: 'Ochrana osobních údajů',
  description:
    'Jak NFC Lichnov zachází s údaji z kontaktního a náborového formuláře, s fotkami a s údaji hráčů. Web používá jen nezbytné cookies.',
  alternates: { canonical: privacyLink.href },
}

const SUMMARY_ICONS = { forms: Mail, youth: UsersRound, cookies: ShieldCheck } as const

/**
 * Privacy information and the cookies section (#cookies), linked from the footer and from both
 * forms. Static: every text comes from src/content/legal.ts.
 */
export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        eyebrow={privacyHero.eyebrow}
        title={privacyHero.title}
        accent={privacyHero.accent}
        lead={privacyHero.lead}
      />

      {/* No surface of its own: below 1024 px the hero photo runs on behind the tiles. */}
      <Container className="pb-16 md:pb-24">
        <h2 className="sr-only">V kostce</h2>
        <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {(Object.keys(SUMMARY_ICONS) as (keyof typeof SUMMARY_ICONS)[]).map((key) => (
            <InfoTile
              key={key}
              icon={SUMMARY_ICONS[key]}
              label={privacySummary[key].label}
              value={privacySummary[key].value}
            />
          ))}
        </div>
      </Container>

      <div className="bg-white py-16 md:py-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-16">
            <LegalContents sections={privacySections} />
            <LegalSections sections={privacySections} />
          </div>
        </Container>
      </div>
    </>
  )
}
