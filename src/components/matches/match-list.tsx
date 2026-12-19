import { MatchCard } from '@/components/matches/match-card'
import { ShowMore } from '@/components/matches/show-more'
import { cx } from '@/lib/cx'
import { formatMonth, formatWeekdayDate, pragueDayKey, pragueMonthKey } from '@/lib/kickoff'
import type { MatchView } from '@/lib/match-view'

/** Under month or day headings, or one plain list ('none') for lists with their own heading. */
export type MatchGrouping = 'month' | 'day' | 'none'

type MatchGroup = { key: string; label: string; matches: MatchView[] }

/** Card grid (DESIGN.md v2, 6.1): one column, two from 768 px, three from 1280 px. */
export const matchGridClass = 'grid gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3'

/** Sentence case for headings: "září 2026" becomes "Září 2026", "sobota 19. 12." "Sobota 19. 12.". */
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

function Cards({ matches, showDate }: { matches: MatchView[]; showDate: boolean }) {
  return (
    <ul className={matchGridClass}>
      {matches.map((match) => (
        <li key={match.id} className="flex flex-col">
          <MatchCard match={match} showDate={showDate} />
        </li>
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
  /**
   * Ungrouped lists only: show this many cards and a „Zobrazit další (n)" button for the rest.
   */
  limit?: number
  className?: string
}

/** Match cards, grouped under month or day headings or as one grid, in the order given. */
export function MatchList({
  matches,
  groupBy = 'month',
  headingLevel = 2,
  limit,
  className,
}: MatchListProps) {
  if (groupBy === 'none') {
    if (limit !== undefined && matches.length > limit) {
      return (
        <div className={className}>
          <ShowMore initial={limit} className={matchGridClass}>
            {matches.map((match) => (
              <MatchCard key={match.id} match={match} />
            ))}
          </ShowMore>
        </div>
      )
    }
    return (
      <div className={className}>
        <Cards matches={matches} showDate />
      </div>
    )
  }

  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <div className={cx('flex flex-col gap-10 md:gap-12', className)}>
      {groupMatches(matches, groupBy).map((group) => (
        <section key={group.key}>
          <Heading className="mb-4 type-subtitle text-brand-900 tabular-nums">
            {group.label}
          </Heading>
          <Cards matches={group.matches} showDate={groupBy === 'month'} />
        </section>
      ))}
    </div>
  )
}
