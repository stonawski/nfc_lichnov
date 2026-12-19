import { cx } from '@/lib/cx'
import type { PitchLayout, PlacedPlayer } from '@/lib/formation'
import { positionLabel } from '@/lib/roster-view'

/** Pitch markings in a 400 × 600 box (2:3, the pitch's own ratio), our goal at the bottom. */
function Markings() {
  return (
    <svg
      viewBox="0 0 400 600"
      className="absolute inset-0 size-full"
      aria-hidden="true"
      focusable="false"
    >
      {/* Mowing stripes: a surface, so a light white is allowed (DESIGN.md 2.1). */}
      {Array.from({ length: 4 }, (_, index) => (
        <rect
          key={index}
          x="16"
          y={16 + index * 142}
          width="368"
          height="71"
          className="fill-white/3"
        />
      ))}
      <g className="fill-none stroke-white/16" strokeWidth="2">
        <rect x="16" y="16" width="368" height="568" />
        <line x1="16" y1="300" x2="384" y2="300" />
        <circle cx="200" cy="300" r="50" />
        {/* Opponent's end. */}
        <rect x="90" y="16" width="220" height="88" />
        <rect x="150" y="16" width="100" height="32" />
        <path d="M 158.6 104 A 50 50 0 0 0 241.4 104" />
        {/* Our end. */}
        <rect x="90" y="496" width="220" height="88" />
        <rect x="150" y="552" width="100" height="32" />
        <path d="M 158.6 496 A 50 50 0 0 1 241.4 496" />
      </g>
      <g className="fill-white/16">
        <circle cx="200" cy="300" r="3" />
        <circle cx="200" cy="76" r="3" />
        <circle cx="200" cy="524" r="3" />
      </g>
    </svg>
  )
}

function Marker({ player }: { player: PlacedPlayer }) {
  const label = [
    player.number,
    player.name ?? 'Hráč',
    positionLabel(player.position),
    player.captain ? 'kapitán' : null,
  ]
    .filter((part) => part !== null)
    .join(', ')

  return (
    <li
      className="absolute flex w-16 -translate-x-1/2 -translate-y-5 flex-col items-center sm:w-24"
      style={{ left: `${player.x}%`, top: `${player.y}%` }}
    >
      <span className="sr-only">{label}</span>
      <span aria-hidden="true" className="relative">
        <span
          className={cx(
            'flex size-10 items-center justify-center rounded-full text-[0.875rem] leading-none font-extrabold text-brand-900 tabular-nums',
            // The goalkeeper wears another colour, as on the pitch.
            player.position === 'GK' ? 'bg-mint' : 'bg-white',
          )}
        >
          {player.number}
        </span>
        {player.captain && (
          <span className="absolute -top-1 -right-2 flex size-5 items-center justify-center rounded-full bg-brand-600 type-meta text-white ring-2 ring-brand-900">
            K
          </span>
        )}
      </span>
      <span aria-hidden="true" className="mt-1 max-w-full truncate type-meta text-white">
        {player.lastName ?? player.name ?? 'Hráč'}
      </span>
    </li>
  )
}

/**
 * The starting XI on a pitch (DESIGN.md v2, 7, Detail zápasu, Sestavy): brand-900 surface with
 * white /16 markings, players as numbered circles on their usual position, the surname under
 * each. Only teams that show names get it, and only players with a known position stand on it.
 */
export function FormationPitch({ layout, team }: { layout: PitchLayout; team: string }) {
  return (
    <figure className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-[2/3] w-full max-w-104 overflow-hidden rounded-md bg-brand-900 sm:rounded-lg">
        <Markings />
        <ol aria-label={`${team} na hřišti`} className="absolute inset-0">
          {layout.placed.map((player) => (
            <Marker key={player.id} player={player} />
          ))}
        </ol>
      </div>
      <figcaption className="mx-auto max-w-104 type-small text-ink-500">
        Hráče ukazujeme na jejich obvyklých pozicích v klubu. Svaz rozestavení v zápisu neuvádí.
      </figcaption>
    </figure>
  )
}
