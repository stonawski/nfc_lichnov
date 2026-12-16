import { MatchRow } from '@/components/matches/match-row'
import {
  formatMonth,
  formatWeekdayDate,
  pragueDayKey,
  pragueMonthKey,
  seasonHalf,
} from '@/lib/kickoff'
import type { MatchView } from '@/lib/match-view'

/** By calendar month, by day, or by half of the season (Podzim, Jaro). */
export type MatchGrouping = 'month' | 'day' | 'half'

const HALF_LABELS = { podzim: 'Podzim', jaro: 'Jaro' } as const

function groupKey(match: MatchView, by: MatchGrouping): string {
  if (by === 'month') return pragueMonthKey(match.kickoff)
  if (by === 'day') return pragueDayKey(match.kickoff)
  return seasonHalf(match.kickoff)
}

function groupLabel(match: MatchView, by: MatchGrouping): string {
  if (by === 'month') return formatMonth(match.kickoff)
  if (by === 'day') return formatWeekdayDate(match.kickoff)
  return HALF_LABELS[seasonHalf(match.kickoff)]
}

type MatchGroup = { key: string; label: string; matches: MatchView[] }

/** Sentence case for headings (DESIGN.md): "září 2026" becomes "Září 2026", "sobota 19. 12." "Sobota 19. 12.". */
function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase('cs') + text.slice(1)
}

/** Consecutive matches of the same Prague month, day or season half, in the given order. */
function groupMatches(matches: MatchView[], by: MatchGrouping): MatchGroup[] {
  const groups: MatchGroup[] = []
  for (const match of matches) {
    const key = groupKey(match, by)
    const last = groups.at(-1)
    if (last?.key === key) {
      last.matches.push(match)
    } else {
      groups.push({ key, label: capitalize(groupLabel(match, by)), matches: [match] })
    }
  }
  return groups
}

type MatchListProps = {
  matches: MatchView[]
  /** Month headings ("Září 2026"), day headings ("Sobota 19. 12.") or „Podzim" / „Jaro". */
  groupBy?: MatchGrouping
  /** Level of the group headings in the page outline. */
  headingLevel?: 2 | 3
}

/** Match rows grouped under month or day headings. Pass matches already sorted by kickoff. */
export function MatchList({ matches, groupBy = 'month', headingLevel = 2 }: MatchListProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      {groupMatches(matches, groupBy).map((group) => (
        <section key={group.key}>
          <Heading className="mb-3 text-display-md text-forest md:mb-4">{group.label}</Heading>
          <ul className="border-t border-line">
            {group.matches.map((match) => (
              <MatchRow key={match.id} match={match} showDate={groupBy !== 'day'} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
