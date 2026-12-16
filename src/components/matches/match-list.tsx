import { MatchRow } from '@/components/matches/match-row'
import { formatMonth, formatWeekdayDate, pragueDayKey, pragueMonthKey } from '@/lib/kickoff'
import type { MatchView } from '@/lib/match-view'

/** Under month or day headings, or one plain list ('none') for short lists with their own heading. */
export type MatchGrouping = 'month' | 'day' | 'none'

type MatchGroup = { key: string; label: string; matches: MatchView[] }

/** Sentence case for headings (DESIGN.md): "září 2026" becomes "Září 2026", "sobota 19. 12." "Sobota 19. 12.". */
function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase('cs') + text.slice(1)
}

/** Consecutive matches of the same Prague month or day, in the given order. */
function groupMatches(matches: MatchView[], by: 'month' | 'day'): MatchGroup[] {
  const groups: MatchGroup[] = []
  for (const match of matches) {
    const key = by === 'month' ? pragueMonthKey(match.kickoff) : pragueDayKey(match.kickoff)
    const last = groups.at(-1)
    if (last?.key === key) {
      last.matches.push(match)
    } else {
      const label = by === 'month' ? formatMonth(match.kickoff) : formatWeekdayDate(match.kickoff)
      groups.push({ key, label: capitalize(label), matches: [match] })
    }
  }
  return groups
}

function Rows({ matches, showDate }: { matches: MatchView[]; showDate: boolean }) {
  return (
    <ul className="border-t border-line">
      {matches.map((match) => (
        <MatchRow key={match.id} match={match} showDate={showDate} />
      ))}
    </ul>
  )
}

type MatchListProps = {
  matches: MatchView[]
  /** Month headings ("Září 2026"), day headings ("Sobota 19. 12.") or none. */
  groupBy?: MatchGrouping
  /** Level of the group headings in the page outline. */
  headingLevel?: 2 | 3
}

/** Match rows, grouped under month or day headings or as one list, in the order given. */
export function MatchList({ matches, groupBy = 'month', headingLevel = 2 }: MatchListProps) {
  if (groupBy === 'none') return <Rows matches={matches} showDate />

  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      {groupMatches(matches, groupBy).map((group) => (
        <section key={group.key}>
          <Heading className="mb-3 text-display-md text-forest md:mb-4">{group.label}</Heading>
          <Rows matches={group.matches} showDate={groupBy === 'month'} />
        </section>
      ))}
    </div>
  )
}
