import Image from 'next/image'

import { PhotoFallback } from '@/components/photo-fallback'
import type { PlayerView, RosterGroup, StaffView } from '@/lib/roster-view'

function PlayerCard({ player }: { player: PlayerView }) {
  return (
    <li>
      <div className="relative aspect-square overflow-hidden bg-forest">
        {player.photo ? (
          <Image
            src={player.photo}
            alt=""
            fill
            sizes="(min-width: 1280px) 290px, (min-width: 1024px) 24vw, (min-width: 768px) 32vw, 48vw"
            className="object-cover object-top"
          />
        ) : (
          <PhotoFallback />
        )}
        {player.number !== null && (
          // On its own forest square, so the number reads on any photo.
          <span className="absolute top-0 left-0 bg-forest px-2.5 py-2 text-[32px] leading-none font-black text-paper tabular-nums md:text-[40px]">
            <span className="sr-only">číslo </span>
            {player.number}
          </span>
        )}
      </div>
      <p className="mt-3 leading-snug font-bold text-ink">{player.name}</p>
      {player.stats && <p className="mt-1 text-small text-ink/70 tabular-nums">{player.stats}</p>}
    </li>
  )
}

/** Soupiska: one section per position group (brankáři, obránci, záložníci, útočníci, ostatní). */
export function Roster({ groups }: { groups: RosterGroup[] }) {
  return (
    <div className="flex flex-col gap-10 md:gap-14">
      {groups.map((group) => (
        <section key={group.group} aria-labelledby={`soupiska-${group.group}`}>
          <h3 id={`soupiska-${group.group}`} className="mb-4 text-display-md text-forest">
            {group.label}
          </h3>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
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
 * Realizační tým: name, role and photo when there is one. A plain list with hairlines, not a
 * grid of outlined cards (DESIGN.md section 9).
 */
export function StaffList({ staff }: { staff: StaffView[] }) {
  return (
    <ul className="max-w-[720px] border-t border-line">
      {staff.map((person) => (
        <li key={person.id} className="flex items-center gap-4 border-b border-line py-4">
          {person.photo && (
            <span className="relative block size-16 shrink-0 overflow-hidden bg-forest">
              <Image src={person.photo} alt="" fill sizes="64px" className="object-cover" />
            </span>
          )}
          <span className="flex min-w-0 flex-col gap-1">
            <span className="font-bold text-ink">{person.name}</span>
            {person.role && <span className="text-small text-ink/70">{person.role}</span>}
          </span>
        </li>
      ))}
    </ul>
  )
}
