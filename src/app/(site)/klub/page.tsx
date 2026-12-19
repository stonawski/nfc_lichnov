import { Building2, Flag, MapPin, Shield } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'

import { DarkPanel } from '@/components/club/dark-panel'
import { ExploreGrid } from '@/components/club/explore-card'
import { HomeTeamsSection, HomeTeamsSkeleton } from '@/components/home/home-teams'
import { Container } from '@/components/ui/container'
import { InfoTile } from '@/components/ui/info-tile'
import { type HeroFact, HeroFacts, PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { club } from '@/config/club'
import { clubColours, clubExplore, clubIntro, clubLeads } from '@/content/club'
import { type ClubCounts, getClubCounts } from '@/lib/club'
import { pluralForm } from '@/lib/plural'

// Team, player and season counts come from Supabase.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'O klubu',
  alternates: { canonical: '/klub' },
  description:
    'NFC Lichnov hraje fotbal v Lichnově od roku 1963. Mládež od předpřípravky po dorost, muži v okresním přeboru a kontakt na klub.',
}

const ABOUT_ID = 'kdo-jsme'
const EXPLORE_ID = 'poznej-klub'

/** Hero facts; a count that failed to load is left out. */
function clubFacts(counts: ClubCounts): HeroFact[] {
  const facts: HeroFact[] = [{ value: club.founded, label: 'založení' }]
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
      <PageHeader
        eyebrow="O klubu"
        title="Fotbal v Lichnově"
        accent="od roku 1963."
        lead={clubLeads.about}
      >
        <HeroFacts facts={facts} />
      </PageHeader>

      {/* No surface of its own: below 1024 px the hero photo runs on behind the panel's top. */}
      <Container as="section" aria-labelledby={ABOUT_ID} className="pb-16 md:pb-24">
        <DarkPanel
          id={ABOUT_ID}
          eyebrow="Kdo jsme"
          title="Jeden klub."
          accent="Desítky let fotbalu."
          text={
            <div className="space-y-4">
              {clubIntro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          }
          aside={
            <div className="grid gap-3 sm:grid-cols-2">
              <InfoTile onDark icon={Shield} label="Spolek" value={club.legalName} />
              <InfoTile onDark icon={Building2} label="IČO" value={club.ico} />
              <InfoTile
                onDark
                icon={MapPin}
                label="Sídlo"
                value={`${club.address.street}, ${club.address.city}`}
              />
              <InfoTile onDark icon={Flag} label="Klubové barvy" value={clubColours} />
            </div>
          }
        />
      </Container>

      <Suspense fallback={<HomeTeamsSkeleton />}>
        <HomeTeamsSection />
      </Suspense>

      <section aria-labelledby={EXPLORE_ID} className="bg-white py-16 md:py-24">
        <Container>
          <SectionHeading
            id={EXPLORE_ID}
            eyebrow="Poznej klub"
            title="Historie, fotky,"
            accent="partneři a kontakt."
          />
          <ExploreGrid links={clubExplore} className="mt-8" />
        </Container>
      </section>
    </>
  )
}
