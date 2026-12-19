import { ArrowRight, CalendarDays, Clock3, type LucideIcon, MapPin } from 'lucide-react'

import { ButtonLink } from '@/components/ui/button'
import { TeamDot } from '@/components/ui/team-dot'
import { teamCompetitionLabel } from '@/config/competitions'
import { trainingParts } from '@/config/trainings'
import type { HomeTeamTile } from '@/lib/teams'

function Row({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="flex items-center gap-3 type-body text-ink-900 tabular-nums">
        <Icon size={20} aria-hidden="true" className="shrink-0 text-brand-600" />
        {value}
      </dd>
    </div>
  )
}

/**
 * One card per team with its training slot (DESIGN.md v2, 7, Klubové stránky): card, sand-200
 * border, radius xl (lg below 640 px). The competition as an eyebrow with the team dot, the name
 * h3, days, time and place with icons, and a small light button to the team page.
 */
export function TrainingCards({ teams }: { teams: HomeTeamTile[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {teams.map((team) => {
        const training = trainingParts(team.slug)
        return (
          <li
            key={team.slug}
            className="flex flex-col rounded-lg border border-sand-200 bg-card p-6 sm:rounded-xl md:p-8"
          >
            <p className="flex items-center gap-2 type-eyebrow text-brand-600">
              <TeamDot slug={team.slug} />
              {teamCompetitionLabel(team.slug)}
            </p>
            <h3 className="mt-3 type-h3 text-balance text-brand-900">{team.name}</h3>
            {training ? (
              <dl className="mt-5 flex flex-col gap-3">
                <Row icon={CalendarDays} label="Dny" value={training.days} />
                <Row icon={Clock3} label="Čas" value={training.time} />
                <Row icon={MapPin} label="Místo" value={training.place} />
              </dl>
            ) : (
              <p className="mt-5 type-body text-ink-500">
                Časy tréninků doplníme na začátku sezóny.
              </p>
            )}
            <div className="mt-auto pt-6">
              <ButtonLink
                href={`/tymy/${encodeURIComponent(team.slug)}`}
                variant="light"
                size="sm"
                iconEnd={ArrowRight}
              >
                Stránka týmu
                <span className="sr-only"> {team.name}</span>
              </ButtonLink>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
