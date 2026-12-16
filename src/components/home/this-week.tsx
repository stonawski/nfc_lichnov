import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'
import { SectionHeader } from '@/components/home/section-header'
import { MatchList } from '@/components/matches/match-list'
import { formatFullDate } from '@/lib/kickoff'
import type { MatchView } from '@/lib/match-view'
import { getNextMatch, getUpcoming } from '@/lib/matches'

const TITLE_ID = 'tento-tyden'
const DAYS = 7

type Week = {
  /** Scheduled matches of every team from now to seven days ahead, soonest first. */
  matches: MatchView[]
  /** Without matches this week: the next scheduled match after it, if any. */
  next: MatchView | null
}

async function loadWeek(): Promise<Week | null> {
  try {
    const matches = await getUpcoming(DAYS)
    return { matches, next: matches.length > 0 ? null : await getNextMatch() }
  } catch (error) {
    console.error(error)
    return null
  }
}

/** „Tento týden": the next seven days of all teams, grouped by day. */
export async function HomeThisWeek() {
  const week = await loadWeek()

  return (
    <section aria-labelledby={TITLE_ID} className="pb-16 md:pb-24">
      <Container>
        <SectionHeader
          id={TITLE_ID}
          title="Tento týden"
          link={{ href: '/zapasy', label: 'Celý rozpis' }}
        />
        <div className="mt-6 md:mt-8">
          {!week ? (
            <p>Rozpis se teď nepodařilo načíst.</p>
          ) : week.matches.length > 0 ? (
            <MatchList matches={week.matches} groupBy="day" headingLevel={3} />
          ) : (
            <>
              <p className="text-body-lg">Tento týden se nehraje.</p>
              {week.next && (
                <p className="mt-3">
                  <ButtonLink href="/zapasy" variant="link" chevron>
                    Další zápasy: {formatFullDate(week.next.kickoff)}
                  </ButtonLink>
                </p>
              )}
            </>
          )}
        </div>
      </Container>
    </section>
  )
}
