import { Container } from '@/components/container'
import { SectionHeader } from '@/components/home/section-header'
import { MatchList } from '@/components/matches/match-list'
import type { MatchView } from '@/lib/match-view'
import { getUpcoming } from '@/lib/matches'

const TITLE_ID = 'nejblizsi-zapasy'
/** How many upcoming matches the section lists, whatever their date. */
const LIMIT = 6
const WEEK_MS = 7 * 24 * 60 * 60 * 1000

type Upcoming = { matches: MatchView[]; title: string }

/**
 * The next six scheduled matches of all active teams. The heading is „Tento týden" when all of
 * them kick off within seven days, „Nejbližší zápasy" otherwise. Null without any (or on error).
 */
async function loadUpcoming(): Promise<Upcoming | null> {
  try {
    const matches = await getUpcoming({ limit: LIMIT })
    if (matches.length === 0) return null
    const weekEnd = Date.now() + WEEK_MS
    const thisWeek = matches.every((match) => match.kickoff.getTime() < weekEnd)
    return { matches, title: thisWeek ? 'Tento týden' : 'Nejbližší zápasy' }
  } catch (error) {
    console.error(error)
    return null
  }
}

/** „Nejbližší zápasy" (or „Tento týden"): upcoming matches grouped by day. Hidden without any. */
export async function HomeUpcomingMatches() {
  const upcoming = await loadUpcoming()
  if (!upcoming) return null

  return (
    <section aria-labelledby={TITLE_ID} className="pb-16 md:pb-24">
      <Container>
        <SectionHeader
          id={TITLE_ID}
          title={upcoming.title}
          link={{ href: '/zapasy', label: 'Celý rozpis' }}
        />
        <div className="mt-6 md:mt-8">
          <MatchList matches={upcoming.matches} groupBy="day" headingLevel={3} />
        </div>
      </Container>
    </section>
  )
}
