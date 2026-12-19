import type { ReactNode } from 'react'

import { PlayerStrip } from '@/components/teams/player-strip'
import { EmptyState, ErrorState } from '@/components/ui/data-state'
import { getRoster } from '@/lib/roster'
import type { PlayerView } from '@/lib/roster-view'

/** Muži, the team whose names are public (`showsPlayerNames`). */
const TEAM = 'muzi'
const TITLE_ID = 'hraci-muzu'

/** One name for the team everywhere: „Muži", never „áčko" or „Mužů" (club decision, Dec 2026). */
const heading = {
  titleId: TITLE_ID,
  eyebrow: 'Hráči',
  title: 'Muži',
  accent: 'na hřišti.',
  link: { href: `/tymy/${TEAM}#soupiska`, label: 'Celý tým Muži' },
}

/** The strip in one of its states; the section under it (recruitment) is sand-100. */
function Strip({ players, state }: { players: PlayerView[] | null; state?: ReactNode }) {
  return (
    <PlayerStrip {...heading} label="Hráči týmu Muži" players={players} state={state} next="sand" />
  )
}

/** Loading: the dark band with card-shaped placeholders in the strip's height. */
export function HomePlayersSkeleton() {
  return (
    <Strip
      players={null}
      state={
        <div aria-busy="true" className="flex gap-4 overflow-hidden">
          <span className="sr-only">Načítám…</span>
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              aria-hidden="true"
              className="h-88 w-[72vw] max-w-78 shrink-0 rounded-lg border border-white/16 bg-white/6 sm:w-[42vw] md:w-[31vw] lg:w-auto lg:flex-1"
            />
          ))}
        </div>
      }
    />
  )
}

/**
 * Player strip of Muži on the home page (DESIGN.md v2, 6.2: after the gallery moment, before
 * recruitment), or its empty or error state on the same dark band.
 */
export async function HomePlayers() {
  let players: PlayerView[] | null
  try {
    players = await getRoster(TEAM)
  } catch (error) {
    console.error(error)
    return <Strip players={null} state={<ErrorState onDark />} />
  }
  if (!players || players.length === 0) {
    return (
      <Strip
        players={null}
        state={
          <EmptyState onDark title="Soupiska týmu Muži zatím není doplněná">
            Hráče doplníme, jakmile je svaz na začátku sezóny zveřejní.
          </EmptyState>
        }
      />
    )
  }
  return <Strip players={players} />
}
