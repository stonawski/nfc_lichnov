import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  type LucideIcon,
  MapPin,
} from 'lucide-react'
import type { ReactNode } from 'react'

import { ButtonLink } from '@/components/ui/button'
import { TeamDot } from '@/components/ui/team-dot'
import { teamCompetitionLabel } from '@/config/competitions'
import { trainingParts } from '@/config/trainings'
import type { HomeTeamTile } from '@/lib/teams'

function Row({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: ReactNode }) {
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

/** The place as a link to its map: a 44 px target with the external arrow. */
function PlaceLink({ place, mapUrl }: { place: string; mapUrl: string }) {
  return (
    <a
      href={mapUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="-my-3 inline-flex min-h-11 items-center gap-1 font-bold text-brand-600 underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-900"
    >
      {place}
      <span className="sr-only">, mapa (otevře se v novém okně)</span>
      <ArrowUpRight size={16} aria-hidden="true" className="shrink-0" />
    </a>
  )
}

/**
 * One card per team with its training slot (DESIGN.md v2, 7, Klubové stránky): card, sand-200
 * border, radius xl (lg below 640 px). The competition as an eyebrow with the team dot, the name
 * h3, days, time and place (a link to the map) with icons, the slot's remark, and a small light
 * button to the team page.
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
              <>
                <dl className="mt-5 flex flex-col gap-3">
                  <Row icon={CalendarDays} label="Dny" value={training.days} />
                  <Row icon={Clock3} label="Čas" value={training.time} />
                  <Row
                    icon={MapPin}
                    label="Místo"
                    value={
                      training.mapUrl ? (
                        <PlaceLink place={training.place} mapUrl={training.mapUrl} />
                      ) : (
                        training.place
                      )
                    }
                  />
                </dl>
                {training.remark && (
                  <p className="mt-4 type-small text-pretty text-ink-500">{training.remark}</p>
                )}
              </>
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
