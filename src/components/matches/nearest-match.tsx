import { ArrowRight, MapPin, Trophy } from 'lucide-react'
import Link from 'next/link'

import { matchLabel } from '@/components/matches/match-text'
import { CrestTile } from '@/components/ui/crest'
import { TeamDot } from '@/components/ui/team-dot'
import { formatDateTime, formatShortDate, formatTime } from '@/lib/kickoff'
import { type MatchClub, type MatchView, roundLabel } from '@/lib/match-view'

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase('cs') + text.slice(1)
}

/** Crest tile 64 / 80 px over the club name (subtitle, h3 size from 768 px), white. */
function Club({ club }: { club: MatchClub }) {
  return (
    <span className="flex min-w-0 flex-col items-center gap-4 text-center">
      <CrestTile name={club.name} src={club.logo} size="lg" onDark eager />
      <span className="line-clamp-3 type-subtitle text-balance break-words text-white md:type-h3">
        {club.name}
      </span>
    </span>
  )
}

/**
 * „Nejbližší zápas" above the match list (DESIGN.md v2, 7, Karta zápasu): brand-900, radius 2xl,
 * two radial glows, both clubs with crest tiles, and between them a white /7 box with the kickoff
 * day (countdown size) and the time in mint. Competition, round and pitch at the bottom with
 * Trophy and MapPin. The whole card links to the match.
 */
export function NearestMatch({ match }: { match: MatchView }) {
  const titleId = `nejblizsi-${match.id}`
  const facts = [
    {
      icon: Trophy,
      text: [match.competition, roundLabel(match.round)].filter(Boolean).join(' · '),
    },
    { icon: MapPin, text: match.pitch },
  ].filter((fact) => fact.text)

  return (
    <article
      aria-labelledby={titleId}
      className="group relative isolate overflow-hidden rounded-xl bg-brand-900 p-6 text-white shadow-lg sm:rounded-2xl sm:p-8 lg:p-10"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_15%,rgb(0_146_63/0.42),transparent_32%),radial-gradient(circle_at_88%_82%,rgb(255_255_255/0.08),transparent_28%)]"
      />
      <Link
        href={`/zapasy/${match.id}`}
        aria-label={`Detail zápasu ${matchLabel(match)}, ${formatDateTime(match.kickoff)}`}
        className="absolute inset-0 z-1 rounded-[inherit] focus-visible:outline-offset-4 focus-visible:outline-white"
      />

      <div className="pointer-events-none">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id={titleId} className="flex flex-wrap items-center gap-x-3 gap-y-1 type-eyebrow">
            <span className="text-mint">Nejbližší zápas</span>
            <span className="flex items-center gap-2 text-on-dark-muted">
              <TeamDot slug={match.team.slug} onDark />
              {match.team.name}
            </span>
          </h2>
          <span
            aria-hidden="true"
            className="hidden items-center gap-2 text-[14px] leading-none font-bold text-on-dark-muted group-hover:text-white motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out sm:inline-flex"
          >
            Detail zápasu
            <ArrowRight
              size={16}
              className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5"
            />
          </span>
        </div>

        {/* Below 640 px the kickoff box runs under both clubs, so the names keep their width. */}
        <div className="mt-8 grid grid-cols-2 items-start gap-x-3 gap-y-6 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-6">
          <Club club={match.home} />
          <div className="order-last col-span-2 flex justify-center rounded-lg border border-white/10 bg-white/7 px-4 py-4 text-center sm:order-none sm:col-span-1 sm:mt-2 sm:min-w-36 sm:px-6">
            <time
              dateTime={match.kickoff.toISOString()}
              className="flex items-baseline gap-3 sm:flex-col sm:items-center sm:gap-2"
            >
              <span className="sr-only">výkop </span>
              <span className="type-countdown whitespace-nowrap tabular-nums">
                {capitalize(formatShortDate(match.kickoff))}
              </span>
              <span className="text-[16px] leading-none font-bold text-mint tabular-nums">
                {formatTime(match.kickoff)}
              </span>
            </time>
          </div>
          <Club club={match.away} />
        </div>

        {facts.length > 0 && (
          <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-6">
            {facts.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2 type-small text-on-dark-muted">
                <Icon size={16} aria-hidden="true" className="shrink-0" />
                {text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
