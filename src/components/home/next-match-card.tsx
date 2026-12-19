import { ButtonLink } from '@/components/button'
import { FlipCountdown } from '@/components/home/flip-countdown'
import { MatchCard } from '@/components/home/match-card'
import type { HomeFixture, HomeTeam } from '@/components/home/types'
import { ClubMark } from '@/components/matches/club-mark'
import { venueLabel } from '@/components/matches/match-text'
import { phaseAt, splitCountdown } from '@/lib/countdown'
import { cx } from '@/lib/cx'
import type { MatchClub } from '@/lib/match-view'

function Club({ club, className }: { club: MatchClub; className?: string }) {
  return (
    <span className={cx('flex min-w-0 flex-col items-center gap-3 text-center', className)}>
      <ClubMark name={club.name} logo={club.logo} size={56} />
      <span className="text-[15px] leading-tight font-bold md:text-[17px]">{club.name}</span>
    </span>
  )
}

/** Clubs with the countdown between them; from kickoff „Právě se hraje" instead. */
function Fixture({ fixture, now }: { fixture: HomeFixture; now: number }) {
  const kickoff = Date.parse(fixture.kickoff)
  const live = phaseAt(kickoff, now) === 'live'

  return (
    <>
      <p className="mt-4 text-body font-medium">
        <time dateTime={fixture.kickoff} className="tabular-nums">
          {fixture.date} · {fixture.time}
        </time>
        {' · '}
        <span className="font-bold text-[#7FD6A3]">{venueLabel(fixture)}</span>
      </p>

      {/* Three columns once the card is wide enough; below that the countdown goes under the clubs. */}
      <div className="@container mt-8">
        <div className="grid grid-cols-2 items-start gap-x-4 gap-y-8 @xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Club club={fixture.home} className="col-start-1 row-start-1" />
          <div className="col-span-2 row-start-2 flex justify-center @xl:col-span-1 @xl:col-start-2 @xl:row-start-1">
            {live ? (
              // About as tall as the countdown, so the card does not jump at kickoff.
              <p className="flex min-h-[60px] items-center border-l-[3px] border-club-green pl-3 text-display-md md:min-h-[76px]">
                Právě se hraje
              </p>
            ) : (
              <FlipCountdown parts={splitCountdown(kickoff - now)} />
            )}
          </div>
          <Club club={fixture.away} className="col-start-2 row-start-1 @xl:col-start-3" />
        </div>
      </div>
    </>
  )
}

const mapLinkClass =
  'font-bold text-paper underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-paper'

type NextMatchCardProps = {
  team: HomeTeam
  /** The featured fixture at `now`, or null when the team has none left. */
  fixture: HomeFixture | null
  now: number
}

/** DESIGN.md section 6 (Karta „Následující zápas"). */
export function NextMatchCard({ team, fixture, now }: NextMatchCardProps) {
  const aside = fixture ? [fixture.round, fixture.competition].filter(Boolean).join(' · ') : null

  return (
    <MatchCard title="Následující zápas" team={team} aside={aside}>
      <div className="flex-1">
        {fixture ? (
          <Fixture fixture={fixture} now={now} />
        ) : (
          <p className="mt-6">Zatím není naplánovaný další zápas.</p>
        )}
      </div>

      <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-forest-2 pt-5">
        {fixture?.pitch ? (
          <p className="text-small text-paper/80">
            Hřiště: {fixture.pitch}
            {fixture.mapUrl && (
              <>
                {' · '}
                <a
                  href={fixture.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={mapLinkClass}
                >
                  Mapa<span className="sr-only"> hřiště (otevře se v novém okně)</span>
                </a>
              </>
            )}
          </p>
        ) : (
          <span />
        )}
        <ButtonLink href={`/zapasy?tym=${encodeURIComponent(team.slug)}`} variant="link" chevron>
          Program zápasů
        </ButtonLink>
      </footer>
    </MatchCard>
  )
}
