import { ArrowUpRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { TeamDot } from '@/components/ui/team-dot'
import { teamCompetitionLabel } from '@/config/competitions'
import { teamCardEyebrow } from '@/config/teams'
import { trainingParts } from '@/config/trainings'
import { cx } from '@/lib/cx'
import { OUR_CREST } from '@/lib/match-view'
import type { HomeTeamTile } from '@/lib/teams'

/**
 * The line under the name: when the team trains, the thing parents look for first, and the slot's
 * remark (start date of a new schedule, the team's note) when it has one.
 */
function teamLine(slug: string): { line: string; remark: string | null } {
  const training = trainingParts(slug)
  return training
    ? { line: `Trénink ${training.shortDays} ${training.time}`, remark: training.remark }
    : { line: 'Zápasy, tabulka a tréninky', remark: null }
}

/**
 * Team card (DESIGN.md v2, 7, Týmy): the whole card links to the team. Radius xl, padding 24 /
 * 32 px, at least 232 px high, lifts 2 px with shadow-soft on hover. The first card (Muži) is dark
 * with the field photo at 12 % under a gradient and our crest on a white tile; the others are
 * card with a sand-200 border, white on hover. At the bottom „kategorie · sezóna" as an eyebrow
 * with the team dot, the name in the H2 look, the competition under it and the training slot.
 */
function TeamCard({
  team,
  season,
  featured,
}: {
  team: HomeTeamTile
  season: string | null
  featured: boolean
}) {
  const { line, remark } = teamLine(team.slug)
  return (
    <Link
      href={`/tymy/${encodeURIComponent(team.slug)}`}
      className={cx(
        'group relative isolate flex h-full min-h-58 flex-col overflow-hidden rounded-lg p-6 sm:rounded-xl md:p-8',
        'motion-safe:transition-[translate,box-shadow,background-color] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
        featured
          ? 'bg-brand-900 text-white shadow-lg'
          : 'border border-sand-200 bg-card text-brand-900 hover:bg-white hover:shadow-soft',
      )}
    >
      {featured && (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <Image
            src="/hero-lichnov-field.webp"
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover opacity-12 brightness-108 contrast-92 saturate-82"
          />
          <div className="absolute inset-0 bg-[linear-gradient(140deg,rgb(24_53_42/0.98)_0%,rgb(24_53_42/0.88)_65%,rgb(20_83_45/0.82)_100%)]" />
        </div>
      )}

      <div className="flex items-start justify-between gap-4">
        {featured ? (
          <span className="inline-flex size-16 items-center justify-center rounded-lg bg-white p-2 shadow-lg">
            <Image
              src={OUR_CREST}
              alt=""
              width={64}
              height={64}
              className="size-full object-contain"
            />
          </span>
        ) : (
          <span />
        )}
        <ArrowUpRight
          size={20}
          aria-hidden="true"
          className={cx(
            'shrink-0 motion-safe:transition-[translate,color] motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5',
            featured
              ? 'text-on-dark-muted group-hover:text-white'
              : 'text-ink-500 group-hover:text-brand-600',
          )}
        />
      </div>

      <div className="mt-auto pt-10">
        <p
          className={cx(
            'flex items-center gap-2 type-eyebrow',
            featured ? 'text-mint' : 'text-brand-600',
          )}
        >
          <TeamDot slug={team.slug} onDark={featured} />
          {teamCardEyebrow(team.slug, season)}
        </p>
        <h3 className="mt-3 type-h2 text-balance break-words">{team.name}</h3>
        <p
          className={cx(
            'mt-3 type-body font-bold text-pretty',
            featured ? 'text-white' : 'text-brand-900',
          )}
        >
          {teamCompetitionLabel(team.slug)}
        </p>
        <p
          className={cx(
            'mt-1 type-body tabular-nums',
            featured ? 'text-on-dark-muted' : 'text-ink-500',
          )}
        >
          {line}
        </p>
        {remark && (
          <p
            className={cx(
              'mt-1 type-small text-pretty',
              featured ? 'text-on-dark-muted' : 'text-ink-500',
            )}
          >
            {remark}
          </p>
        )}
      </div>
    </Link>
  )
}

/**
 * Team cards: 1 column, 2 from 768 px, 3 from 1024 px; 16 px gap, 24 px from 1024 px. Shown on
 * the home page, /tymy and /klub. The cards are h3s, so place them under an H2 (or the page H1).
 * `season` is the current season („2026/2027"); null leaves only the category in the eyebrow.
 */
export function TeamGrid({
  teams,
  season,
  className,
}: {
  teams: HomeTeamTile[]
  season: string | null
  className?: string
}) {
  return (
    <ul className={cx('grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6', className)}>
      {teams.map((team, index) => (
        <li key={team.slug}>
          <TeamCard team={team} season={season} featured={index === 0} />
        </li>
      ))}
    </ul>
  )
}
