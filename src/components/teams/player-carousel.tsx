'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import { type KeyboardEvent, type ReactNode, useId } from 'react'

import { IconButton } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { itemWidth, scrollBehavior, useRail } from '@/components/ui/use-rail'
import type { PlayerView } from '@/lib/roster-view'

/**
 * One card of the strip (DESIGN.md v2, 7, Pás hráčů): the photo from the bottom (92 % of the
 * height, from the top of the photo), the brand-950 veil anchored to the text (5.3, at least 82 %
 * under the name and position), the name as subtitle, the position as an eyebrow in on-dark-muted
 * and the shirt number on a solid brand-900 plate. Without a photo: the club's placeholder.
 */
function PlayerSlide({ player }: { player: PlayerView }) {
  const sizes = '(min-width: 1024px) 15vw, (min-width: 768px) 31vw, (min-width: 640px) 42vw, 72vw'
  return (
    <li className="group relative isolate flex h-88 w-[72vw] max-w-78 shrink-0 snap-start flex-col justify-end overflow-hidden border-r border-white/10 sm:h-98 sm:w-[42vw] sm:max-w-none md:w-[31vw] lg:h-106 lg:w-[calc(100%/7)]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-900">
        {player.photo ? (
          <div className="absolute inset-x-0 bottom-0 h-[92%] overflow-hidden">
            <Image
              src={player.photo}
              alt=""
              fill
              sizes={sizes}
              draggable={false}
              className="object-cover object-top motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out motion-safe:group-hover:scale-[1.02]"
            />
          </div>
        ) : (
          <Image
            src="/player-placeholder.webp"
            alt=""
            fill
            sizes={sizes}
            draggable={false}
            className="object-cover object-center"
          />
        )}
      </div>

      <div className="photo-scrim flex items-end justify-between gap-3 p-5 [--scrim-fade:72px] photo-scrim-deep sm:p-6">
        <div className="min-w-0">
          <p className="type-subtitle leading-tight text-balance break-words text-white">
            {player.name}
          </p>
          <p className="mt-2 type-eyebrow text-on-dark-muted">{player.position}</p>
        </div>
        {player.number !== null && (
          <p className="shrink-0 rounded-sm bg-brand-900 px-2 py-1 type-score text-white">
            <span className="sr-only">číslo dresu </span>
            {player.number}
          </p>
        )}
      </div>
    </li>
  )
}

type PlayerCarouselProps = {
  players: PlayerView[]
  /** Accessible name of the carousel, such as „Hráči týmu Muži". */
  label: string
  /** The heading block on the dark band (eyebrow, H2, optional link); the arrows sit beside it. */
  heading: ReactNode
  /** A link beside the arrows, such as „Celý tým Muži". */
  action?: ReactNode
}

/**
 * The player cards of the strip: a horizontal row that scrolls by touch, mouse drag, the 44 px
 * arrows and the arrow keys (Home and End jump to the ends). It never moves by itself. The arrows
 * hide when every card fits, and each one is disabled at its end of the row.
 */
export function PlayerCarousel({ players, label, heading, action }: PlayerCarouselProps) {
  const trackId = useId()
  const { trackRef, edges, page, trackProps } = useRail<HTMLDivElement>()

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const track = event.currentTarget
    const moves: Record<string, () => void> = {
      ArrowLeft: () => track.scrollBy({ left: -itemWidth(track), behavior: scrollBehavior() }),
      ArrowRight: () => track.scrollBy({ left: itemWidth(track), behavior: scrollBehavior() }),
      // Jumps to the ends: a smooth scroll across the whole squad would take seconds.
      Home: () => track.scrollTo({ left: 0 }),
      End: () => track.scrollTo({ left: track.scrollWidth }),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    move()
  }

  return (
    <>
      <Container className="flex flex-col gap-6 pt-12 pb-8 sm:flex-row sm:items-end sm:justify-between md:pt-16 md:pb-10">
        <div className="min-w-0">{heading}</div>
        <div className="flex shrink-0 items-center justify-between gap-4">
          {action}
          {!edges.fits && (
            <div className="flex gap-2">
              <IconButton
                onDark
                label="Předchozí hráči"
                icon={ChevronLeft}
                aria-controls={trackId}
                disabled={edges.start}
                onClick={() => page(-1)}
              />
              <IconButton
                onDark
                label="Další hráči"
                icon={ChevronRight}
                aria-controls={trackId}
                disabled={edges.end}
                onClick={() => page(1)}
              />
            </div>
          )}
        </div>
      </Container>

      <div
        id={trackId}
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        {...trackProps}
        className="scrollbar-none cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain border-t border-white/10 select-none focus-visible:-outline-offset-4 focus-visible:outline-white"
      >
        <ul className="flex">
          {players.map((player) => (
            <PlayerSlide key={player.id} player={player} />
          ))}
        </ul>
      </div>
    </>
  )
}
