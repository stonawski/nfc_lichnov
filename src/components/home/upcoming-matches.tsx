import type { ReactNode } from 'react'

import { MatchList } from '@/components/matches/match-list'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { SectionHeading } from '@/components/ui/section-heading'
import type { MatchView } from '@/lib/match-view'
import { getUpcoming } from '@/lib/matches'

const TITLE_ID = 'nejblizsi-zapasy'
/** How many upcoming matches the section lists, whatever their date. */
const LIMIT = 6
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

type Upcoming = { matches: MatchView[]; thisWeek: boolean }

/** The matches, and whether all of them kick off within seven days. Null when loading fails. */
async function loadUpcoming(): Promise<Upcoming | null> {
  try {
    const matches = await getUpcoming({ limit: LIMIT })
    const weekEnd = Date.now() + WEEK_MS
    return { matches, thisWeek: matches.every((match) => match.kickoff.getTime() < weekEnd) }
  } catch (error) {
    console.error(error)
    return null
  }
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-white py-16 md:py-24">
      <Container>
        <SectionHeading
          id={TITLE_ID}
          eyebrow="Všechny týmy"
          title={title}
          link={{ href: '/zapasy', label: 'Celý rozpis' }}
        />
        <div className="mt-8">{children}</div>
      </Container>
    </section>
  )
}

export function HomeUpcomingSkeleton() {
  return (
    <Section title="Nejbližší zápasy">
      <Skeleton count={4} />
    </Section>
  )
}

/**
 * The next six scheduled matches of all active teams, grouped by day. The heading is „Tento
 * týden" when all of them kick off within seven days, „Nejbližší zápasy" otherwise.
 */
export async function HomeUpcomingMatches() {
  const upcoming = await loadUpcoming()

  if (!upcoming) {
    return (
      <Section title="Nejbližší zápasy">
        <ErrorState />
      </Section>
    )
  }
  const { matches, thisWeek } = upcoming
  if (matches.length === 0) {
    return (
      <Section title="Nejbližší zápasy">
        <EmptyState title="Teď nás žádný zápas nečeká">
          Další zápasy doplníme, jakmile svaz zveřejní rozpis.
        </EmptyState>
      </Section>
    )
  }

  return (
    <Section title={thisWeek ? 'Tento týden' : 'Nejbližší zápasy'}>
      <MatchList matches={matches} groupBy="day" headingLevel={3} />
    </Section>
  )
}
