import type { Metadata } from 'next'

import { ClubContact } from '@/components/club/club-contact'
import { type ClubFact, ClubFacts } from '@/components/club/club-facts'
import { Container } from '@/components/container'
import { HomeTeams } from '@/components/home/team-tiles'
import { PageHeader } from '@/components/page-header'
import { SectionHeader } from '@/components/section-header'
import { club } from '@/config/club'
import { clubIntro, clubLeads } from '@/content/club'
import { type ClubCounts, getClubCounts } from '@/lib/club'
import { pluralForm } from '@/lib/plural'

// Team, player and season counts come from Supabase.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'O klubu',
  description:
    'NFC Lichnov hraje fotbal v Lichnově od roku 1963. Mládež od předpřípravky po dorost, muži v okresním přeboru a kontakt na klub.',
}

const CONTACT_ID = 'kontakt-klubu'

function clubFacts(counts: ClubCounts): ClubFact[] {
  const facts: ClubFact[] = [{ value: club.founded, label: 'založení' }]
  if (counts.teams) {
    facts.push({ value: counts.teams, label: pluralForm(counts.teams, ['tým', 'týmy', 'týmů']) })
  }
  if (counts.players) {
    facts.push({
      value: counts.players,
      label: pluralForm(counts.players, ['hráč', 'hráči', 'hráčů']),
    })
  }
  if (counts.seasons) {
    facts.push({
      value: counts.seasons,
      label: `${pluralForm(counts.seasons, ['sezóna', 'sezóny', 'sezón'])} v archivu`,
    })
  }
  return facts
}

export default async function ClubPage() {
  const facts = clubFacts(await getClubCounts())

  return (
    <>
      <PageHeader eyebrow="Klub" title="O klubu" lead={clubLeads.about} />
      <Container>
        <div className="max-w-[68ch] space-y-5">
          {clubIntro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <ClubFacts facts={facts} aria-label="Klub v číslech" className="mt-12 md:mt-16" />
      </Container>

      <HomeTeams />

      <section aria-labelledby={CONTACT_ID} className="bg-paper-2 py-16 md:py-24">
        <Container>
          <SectionHeader id={CONTACT_ID} title="Kontakt" />
          <div className="mt-8">
            <ClubContact />
          </div>
        </Container>
      </section>
    </>
  )
}
