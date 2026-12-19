import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'

import { STATUS_LABEL, audienceLabel } from '@/components/matches/match-text'
import { ButtonLink } from '@/components/ui/button'
import { TeamDot } from '@/components/ui/team-dot'
import { club, clubPhoneHref } from '@/config/club'
import type { MatchView } from '@/lib/match-view'

type Fact = { term: string; value: ReactNode }

/** A 44 px target inside the row without making the row taller (DESIGN.md v2, 9). */
const phoneLinkClass =
  '-my-3 inline-flex min-h-11 items-center whitespace-nowrap underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-600 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out'

/** Facts that exist for this match, in a fixed order. */
function factsOf(match: MatchView): Fact[] {
  const facts: (Fact | null)[] = [
    {
      term: 'Tým',
      value: (
        <span className="inline-flex items-center gap-2">
          <TeamDot slug={match.team.slug} />
          {match.team.name}
        </span>
      ),
    },
    { term: 'Soutěž', value: match.competition },
    match.round ? { term: 'Kolo', value: `${match.round}.` } : null,
    { term: 'Hrajeme', value: match.isHome ? 'doma' : 'venku' },
    // The score says it all for a played match; přípravky and unclosed reports get their status.
    match.status === 'scheduled' || match.score
      ? null
      : { term: 'Stav', value: STATUS_LABEL[match.status] },
    match.halftime
      ? { term: 'Poločas', value: `${match.halftime.home}:${match.halftime.away}` }
      : null,
    match.penalties
      ? { term: 'Penalty', value: `${match.penalties.home}:${match.penalties.away}` }
      : null,
    match.referee ? { term: 'Rozhodčí', value: match.referee } : null,
    match.audience === null ? null : { term: 'Diváci', value: audienceLabel(match.audience) },
    // Before kickoff only: whoever is unsure whether the match is on calls the club.
    match.status === 'scheduled'
      ? {
          term: 'Kontakt',
          value: (
            <a href={clubPhoneHref} className={phoneLinkClass}>
              <span className="sr-only">Telefon klubu </span>
              {club.phone}
            </a>
          ),
        }
      : null,
  ]
  return facts.filter((fact): fact is Fact => fact !== null)
}

/**
 * The panel next to the match hero (DESIGN.md v2, 7, Detail zápasu): card, radius xl, sand-200
 * border, with the facts of the match and a link to all matches of the team. Before kickoff a
 * „Kontakt" row with the club phone and a note that fixtures come from FAČR once a day.
 */
export function MatchFacts({ match }: { match: MatchView }) {
  return (
    <section
      aria-labelledby="o-zapasu"
      className="flex flex-col rounded-lg border border-sand-200 bg-card p-6 sm:rounded-xl md:p-8"
    >
      <h2 id="o-zapasu" className="type-eyebrow text-brand-600">
        O zápase
      </h2>
      <dl className="mt-4 divide-y divide-sand-200">
        {factsOf(match).map(({ term, value }) => (
          <div key={term} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="type-eyebrow text-ink-500">{term}</dt>
            <dd className="text-right text-[1rem] leading-snug font-bold text-brand-900 tabular-nums">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {match.status === 'scheduled' && (
        <p className="mt-4 type-small text-ink-500">
          Termíny přebíráme ze svazu jednou denně; v&nbsp;den zápasu volejte klub.
        </p>
      )}
      <ButtonLink
        href={`/zapasy?tym=${encodeURIComponent(match.team.slug)}`}
        variant="light"
        size="sm"
        iconEnd={ArrowRight}
        className="mt-6 self-start"
      >
        Všechny zápasy týmu
        <span className="sr-only"> {match.team.name}</span>
      </ButtonLink>
    </section>
  )
}
