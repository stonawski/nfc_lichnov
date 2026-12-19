import Image from 'next/image'

import { plural } from '@/lib/plural'
import type { PlayerView, RosterGroup, StaffView } from '@/lib/roster-view'

/** Photo frame of a player or staff card: the photo from the top, or the placeholder figure. */
function Portrait({
  photo,
  placeholder,
  sizes,
}: {
  photo: string | null
  placeholder: string
  sizes: string
}) {
  return photo ? (
    <Image src={photo} alt="" fill sizes={sizes} className="object-cover object-top" />
  ) : (
    <Image src={placeholder} alt="" fill sizes={sizes} className="object-contain object-bottom" />
  )
}

/**
 * Player card: card with a sand-200 border, radius xl (lg below 640 px), the photo 4:4.2 from the
 * top (the placeholder figure without one), the shirt number on a solid brand-900 plate (DESIGN.md
 * v2, 5.3), the name and the season numbers.
 */
function PlayerCard({ player }: { player: PlayerView }) {
  return (
    <li className="overflow-hidden rounded-lg border border-sand-200 bg-card sm:rounded-xl">
      <div className="relative aspect-[4/4.2] bg-white">
        <Portrait
          photo={player.photo}
          placeholder="/player-placeholder.webp"
          sizes="(min-width: 1280px) 190px, (min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw"
        />
        {player.number !== null && (
          <span className="absolute top-3 left-3 rounded-sm bg-brand-900 px-2 py-1 text-[20px] leading-none font-black text-white tabular-nums">
            <span className="sr-only">číslo </span>
            {player.number}
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="text-[16px] leading-snug font-extrabold tracking-[-0.02em] text-balance text-brand-900">
          {player.name}
        </p>
        {player.stats && <p className="mt-1 type-meta text-ink-500 tabular-nums">{player.stats}</p>}
      </div>
    </li>
  )
}

/** Soupiska (Muži only): „Brankáři", then all other players as „Hráči"; 2, 3, 4 or 6 columns. */
export function Roster({ groups }: { groups: RosterGroup[] }) {
  return (
    <div className="flex flex-col gap-12 md:gap-16">
      {groups.map((group) => (
        <section key={group.key} aria-labelledby={`soupiska-${group.key}`}>
          <h3
            id={`soupiska-${group.key}`}
            className="mb-4 flex items-baseline gap-3 type-h3 text-brand-900 md:mb-6"
          >
            {group.label}
            <span className="type-meta text-ink-500 tabular-nums">
              {plural(group.players.length, ['hráč', 'hráči', 'hráčů'])}
            </span>
          </h3>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6 xl:grid-cols-6">
            {group.players.map((player) => (
              <PlayerCard key={player.id} player={player} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/**
 * Realizační tým (DESIGN.md v2, 7, Pás hráčů): cards with a sand-200 border, radius xl; the photo
 * 112 px wide on the left on phones, 4:4.2 on top from 640 px; role as a brand-600 eyebrow, name
 * as subtitle. The grid is centred, at most 392 px per card.
 */
export function StaffList({ staff }: { staff: StaffView[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-4 lg:gap-6">
      {staff.map((person) => (
        <li
          key={person.id}
          className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc((100%-3rem)/3)] lg:max-w-98"
        >
          <article className="grid h-full grid-cols-[112px_minmax(0,1fr)] overflow-hidden rounded-lg border border-sand-200 bg-card sm:block sm:rounded-xl">
            <div className="relative min-h-36 bg-white sm:aspect-[4/4.2] sm:min-h-0">
              <Portrait
                photo={person.photo}
                placeholder="/staff-placeholder.webp"
                sizes="(min-width: 1024px) 392px, (min-width: 640px) 50vw, 112px"
              />
            </div>
            <div className="flex min-w-0 flex-col justify-center p-5 sm:p-6">
              <p className="type-eyebrow text-brand-600">{person.role ?? 'Realizační tým'}</p>
              <p className="mt-2 type-subtitle text-brand-900">{person.name}</p>
            </div>
          </article>
        </li>
      ))}
    </ul>
  )
}
