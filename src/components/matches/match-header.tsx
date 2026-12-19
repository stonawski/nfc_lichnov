import { ArrowRight, CalendarDays, CalendarPlus, Goal, MapPin } from 'lucide-react'
import Image from 'next/image'

import { matchCalendarHref } from '@/components/matches/match-calendar'
import { matchTitle } from '@/components/matches/match-meta'
import {
  STATUS_LABEL,
  isClubGround,
  penaltiesText,
  pitchMapUrl,
  venueLine,
} from '@/components/matches/match-text'
import { ResultChip } from '@/components/matches/result-chip'
import { ButtonLink, buttonClass } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { CrestTile } from '@/components/ui/crest'
import { ShareButton } from '@/components/ui/share-button'
import { TeamDot } from '@/components/ui/team-dot'
import { arealVisitHref } from '@/content/areal'
import { formatDateTime, formatTime } from '@/lib/kickoff'
import {
  type GoalLine,
  type MatchClub,
  type MatchDetail,
  type MatchView,
  goalLines,
  isUpcoming,
  matchHref,
  roundLabel,
} from '@/lib/match-view'
import { absoluteUrl } from '@/lib/site-url'

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase('cs') + text.slice(1)
}

/** Club name in the dark match cards (hero and „Nejbližší zápas"); see `Club`. */
export const clubNameClass =
  'text-[1rem] leading-[1.25] font-extrabold tracking-[-0.02em] text-balance break-words text-white xs:type-subtitle md:type-h3'

const SIDE_LABEL = { home: 'Domácí', away: 'Hosté' } as const

/**
 * „Domácí" or „Hosté" (eyebrow) over a crest tile 64 / 80 px over the club name, white: 16 px /
 * 800 below 480 px (a column there is about 78 px, „Lokomotiva" in 20 px is 106), subtitle from
 * 480 px, h3 from 768 px. A long name wraps, it is never cut. The club spans both rows of the
 * heading grid (subgrid), so both labels share the first row and the crests start level with the
 * score or kickoff box in the second.
 */
function Club({ club, side }: { club: MatchClub; side: 'home' | 'away' }) {
  // `grid-cols-1` (not an implicit auto column) and flex centring: with enlarged text a crest
  // wider than the column overflows both sides evenly instead of running off the card.
  return (
    <span
      className={`row-span-2 row-start-1 grid min-w-0 grid-cols-1 grid-rows-subgrid text-center ${side === 'home' ? 'col-start-1' : 'col-start-3'}`}
    >
      <span className="flex flex-col items-center">
        <span className="type-eyebrow text-on-dark-muted">
          {SIDE_LABEL[side]}
          <span className="sr-only">:</span>
        </span>
      </span>
      <span className="flex min-w-0 flex-col items-center gap-4">
        <CrestTile name={club.name} src={club.logo} size="lg" onDark eager />
        <span className={clubNameClass}>{club.name}</span>
      </span>
    </span>
  )
}

/**
 * Between the clubs (DESIGN.md v2, 7, Stavy zápasu): the score (score-xl) with halftime and
 * penalties under it, the kickoff box (white /7, radius lg) of a scheduled match, or a status
 * chip. Never a kickoff time for a match awaiting its report, never a score for přípravky.
 */
function Centre({ match }: { match: MatchView }) {
  if (match.score) {
    const extras = [
      match.halftime && `poločas ${match.halftime.home}:${match.halftime.away}`,
      match.penalties && penaltiesText(match.penalties),
    ].filter(Boolean)
    return (
      <span className="flex flex-col items-center gap-2 pt-4 sm:pt-6">
        <span className="type-score-xl whitespace-nowrap text-white tabular-nums">
          {match.score.home}:{match.score.away}
        </span>
        {extras.length > 0 && (
          <span className="type-meta whitespace-nowrap text-on-dark-muted tabular-nums">
            <span className="sr-only">, </span>
            {extras.join(' · ')}
          </span>
        )}
        {match.result && (
          <ResultChip
            result={match.result}
            onPenalties={match.onPenalties}
            onDark
            className="mt-1"
          />
        )}
        <span className="sr-only">,</span>
      </span>
    )
  }

  if (match.status === 'scheduled') {
    return (
      <span className="mt-2 flex min-w-24 flex-col items-center gap-2 rounded-lg border border-white/10 bg-white/7 px-4 py-4 sm:min-w-32 sm:px-6">
        <span className="type-countdown text-white tabular-nums">
          <span className="sr-only">, výkop </span>
          {formatTime(match.kickoff)}
        </span>
        <span aria-hidden="true" className="type-eyebrow text-mint">
          Výkop
        </span>
      </span>
    )
  }

  return (
    <span className="flex flex-col items-center pt-6 sm:pt-8">
      <span className="sr-only">, </span>
      <Chip variant="dark" className="max-w-32 justify-center text-center">
        {STATUS_LABEL[match.status]}
      </Chip>
    </span>
  )
}

/** "36′, 74′"; a goal without a minute adds nothing. */
function minutesText(minutes: GoalLine['minutes']): string {
  return minutes
    .filter((minute) => minute !== null)
    .map((minute) => `${minute}′`)
    .join(', ')
}

/** Goals of one club under its name: scorer and minutes, small, `on-dark-muted`. */
function ClubGoals({ club, lines }: { club: MatchClub; lines: GoalLine[] }) {
  if (lines.length === 0) return <span />
  return (
    <ul aria-label={`Góly: ${club.name}`} className="flex flex-col items-center gap-1 text-center">
      {lines.map((line, index) => {
        const minutes = minutesText(line.minutes)
        return (
          <li key={line.player ?? index} className="type-small text-balance text-on-dark-muted">
            <Goal size={14} aria-hidden="true" className="mr-1.5 inline-block align-[-2px]" />
            {line.player ?? 'Hráč'}
            {minutes && <span className="ml-1.5 text-white tabular-nums">{minutes}</span>}
          </li>
        )
      })}
    </ul>
  )
}

/**
 * Not kicked off when the page renders. The page renders at most every 5 minutes (ISR), so the
 * calendar and share buttons leave with the next render after kickoff (the .ics route still
 * answers for any scheduled match).
 */
function upcomingAtRender(match: MatchView): boolean {
  return isUpcoming(match, Date.now())
}

/**
 * Match detail hero (DESIGN.md v2, 7, Detail zápasu): a brand-900 card, radius 2xl, with the
 * field photo at 12 % under a brand-900 → brand-700 /82 gradient. Team, competition and round as
 * an eyebrow, both clubs („Domácí", „Hosté") as the H1 with the score and outcome, kickoff box or
 * status chip between them, the goals with minutes under each club (only teams with public
 * names), and under a white /10 line the date, the venue (our pitch with its full address) and
 * the actions: before kickoff „Přidat do kalendáře" (.ics) and „Sdílet", then the map link and on
 * our pitch „Jak se k nám dostat" to the areál page.
 */
export function MatchHero({ match }: { match: MatchDetail }) {
  const context = [match.competition, roundLabel(match.round)].filter(Boolean).join(' · ')
  const mapUrl = pitchMapUrl(match)
  const venue = venueLine(match)
  const ourGround = isClubGround(match)
  const goals = match.showsNames
    ? { home: goalLines(match.events, 'home'), away: goalLines(match.events, 'away') }
    : null
  const hasGoals = goals !== null && goals.home.length + goals.away.length > 0
  const upcoming = upcomingAtRender(match)

  return (
    <div className="relative isolate overflow-hidden rounded-xl bg-brand-900 p-6 text-white shadow-lg sm:rounded-2xl sm:p-8 lg:p-10">
      <Image
        src="/hero-lichnov-field.webp"
        alt=""
        aria-hidden="true"
        fill
        sizes="(min-width: 1024px) 860px, 100vw"
        className="-z-10 object-cover object-[66%_center] opacity-12 brightness-108 contrast-92 saturate-82"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,var(--color-brand-900)_0%,rgb(24_53_42/0.96)_48%,rgb(20_83_45/0.82)_100%)]"
      />

      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 type-eyebrow text-on-dark-muted">
        <span className="flex items-center gap-2">
          <TeamDot slug={match.team.slug} onDark />
          {match.team.name}
        </span>
        {context && (
          <>
            <span aria-hidden="true">·</span>
            <span>{context}</span>
          </>
        )}
      </p>

      <h1 className="mt-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] grid-rows-[auto_auto] items-start gap-3 sm:gap-x-6 md:mt-10">
        <Club club={match.home} side="home" />
        <span className="col-start-2 row-start-2 flex flex-col items-center">
          {!match.score && <span className="sr-only"> vs </span>}
          <Centre match={match} />
        </span>
        <Club club={match.away} side="away" />
      </h1>

      {hasGoals && (
        <div className="mt-6 grid grid-cols-2 gap-x-6 sm:gap-x-12">
          <ClubGoals club={match.home} lines={goals.home} />
          <ClubGoals club={match.away} lines={goals.away} />
        </div>
      )}

      <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 md:mt-10">
        <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
          <li className="flex items-start gap-2 type-small text-on-dark-muted">
            <CalendarDays size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <time dateTime={match.kickoff.toISOString()} className="tabular-nums">
              {capitalize(formatDateTime(match.kickoff))}
            </time>
          </li>
          {venue && (
            <li className="flex items-start gap-2 type-small text-on-dark-muted">
              <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              {venue}
            </li>
          )}
        </ul>
        {(upcoming || mapUrl || ourGround) && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            {upcoming && (
              <>
                {/* A plain link: next/link would prefetch the file. */}
                <a href={matchCalendarHref(match)} className={buttonClass('ghost', 'sm')}>
                  <CalendarPlus size={16} aria-hidden="true" className="shrink-0" />
                  <span>Přidat do kalendáře</span>
                </a>
                <ShareButton
                  url={absoluteUrl(matchHref(match))}
                  title={matchTitle(match)}
                  text={`${matchTitle(match)}, ${formatDateTime(match.kickoff)}`}
                  variant="ghost"
                />
              </>
            )}
            {mapUrl && (
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass('ghost', 'sm')}
              >
                <MapPin size={16} aria-hidden="true" className="shrink-0" />
                <span>Hřiště na mapě</span>
                <span className="sr-only"> (otevře se v novém okně)</span>
              </a>
            )}
            {ourGround && (
              <ButtonLink
                href={arealVisitHref}
                variant="link-on-dark"
                size="sm"
                iconEnd={ArrowRight}
              >
                Jak se k nám dostat
              </ButtonLink>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
