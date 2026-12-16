import { Container } from '@/components/container'
import { loadHomeMatches } from '@/components/home/match-data'
import { MatchSwitcher } from '@/components/home/match-switcher'

/** Selected when the page loads. */
const DEFAULT_TEAM = 'muzi'

/**
 * Team switcher with the „Následující zápas" and „Odehrané zápasy" cards. Every team's data is
 * loaded here and passed to the client switcher, so switching teams makes no request.
 */
export async function HomeMatches() {
  const data = await loadHomeMatches()

  return (
    <section aria-labelledby="zapasy-nadpis" className="bg-paper pt-12 pb-16 md:pb-24">
      <Container>
        <h2 id="zapasy-nadpis" className="sr-only">
          Zápasy
        </h2>
        {!data ? (
          <p>Zápasy se teď nepodařilo načíst.</p>
        ) : data.teams.length === 0 ? (
          <p>V rozpisu zatím nejsou žádné zápasy.</p>
        ) : (
          <MatchSwitcher
            teams={data.teams}
            initialSlug={
              data.teams.find((team) => team.slug === DEFAULT_TEAM)?.slug ?? data.teams[0].slug
            }
            renderedAt={data.renderedAt}
          />
        )}
      </Container>
    </section>
  )
}
