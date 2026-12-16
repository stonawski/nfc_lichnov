import Image from 'next/image'
import Link from 'next/link'

import { Container } from '@/components/container'
import { SectionHeader } from '@/components/home/section-header'
import { PhotoFallback } from '@/components/photo-fallback'
import { teamCompetitionName } from '@/config/competitions'
import { teamColor } from '@/config/teams'
import { type HomeTeamTile, getHomeTeams } from '@/lib/teams'

const TITLE_ID = 'nase-tymy'

/** Shown for teams without a league, which only play tournaments (předpřípravka). */
const NO_COMPETITION = 'Turnaje'

/**
 * Team tile (DESIGN.md section 6, Dlaždice týmu): 3:2 photo or the forest fallback, ink under
 * the text, team name in display-md paper and the competition in small paper 80 %. A 4px bar in
 * the team colour on the left edge. The whole tile links to the team.
 */
function TeamTile({ team }: { team: HomeTeamTile }) {
  return (
    <Link
      href={`/tymy/${encodeURIComponent(team.slug)}`}
      className="group relative isolate flex aspect-[3/2] flex-col justify-end overflow-hidden bg-forest text-paper"
    >
      {team.heroImage ? (
        <Image
          src={team.heroImage}
          alt=""
          fill
          sizes="(min-width: 1280px) 400px, (min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="-z-10 object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-brand motion-safe:group-hover:scale-[1.02]"
        />
      ) : (
        <PhotoFallback className="-z-10" />
      )}
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: teamColor(team.slug) }}
      />
      <span className="tile-scrim flex flex-col gap-1 p-5 [--scrim-fade:64px] md:p-6">
        <span className="text-display-md">{team.name}</span>
        <span className="text-small text-paper/80">
          {teamCompetitionName(team.slug) ?? NO_COMPETITION}
        </span>
      </span>
    </Link>
  )
}

/** „Naše týmy": active teams by sort order, 3 columns desktop, 2 tablet, 1 mobile. */
export async function HomeTeams() {
  let teams: HomeTeamTile[] = []
  try {
    teams = await getHomeTeams()
  } catch (error) {
    console.error(error)
  }
  if (teams.length === 0) return null

  return (
    <section aria-labelledby={TITLE_ID} className="py-16 md:py-24">
      <Container>
        <SectionHeader id={TITLE_ID} title="Naše týmy" />
        <ul className="mt-6 grid gap-4 md:mt-8 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <li key={team.slug}>
              <TeamTile team={team} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
