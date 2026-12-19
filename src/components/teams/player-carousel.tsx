'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import {
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'

import { IconButton } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import type { PlayerView } from '@/lib/roster-view'

/** A mouse drag shorter than this is a click, not a drag. */
const DRAG_THRESHOLD = 4

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
}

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
  /** A link beside the arrows, such as „Tým Mužů". */
  action?: ReactNode
}

/**
 * The player cards of the strip: a horizontal row that scrolls by touch, mouse drag, the 44 px
 * arrows and the arrow keys (Home and End jump to the ends). It never moves by itself. The arrows
 * hide when every card fits, and each one is disabled at its end of the row.
 */
export function PlayerCarousel({ players, label, heading, action }: PlayerCarouselProps) {
  const trackId = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointer: number; x: number; scroll: number; moved: boolean } | null>(null)
  const [edges, setEdges] = useState({ start: true, end: false, fits: false })

  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    setEdges({ start: track.scrollLeft <= 1, end: track.scrollLeft >= max - 1, fits: max <= 1 })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    // The observer reports the first size right away, so this also takes the first measure.
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    return () => observer.disconnect()
  }, [measure])

  /** Width of one card, the step of the arrow keys. */
  function cardWidth(track: HTMLDivElement) {
    return track.querySelector('li')?.getBoundingClientRect().width ?? track.clientWidth
  }

  function page(direction: -1 | 1) {
    const track = trackRef.current
    if (!track) return
    // A whole view minus one card, so the last card of this view opens the next one.
    const step = Math.max(cardWidth(track), track.clientWidth - cardWidth(track))
    track.scrollBy({ left: direction * step, behavior: scrollBehavior() })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const track = event.currentTarget
    const moves: Record<string, () => void> = {
      ArrowLeft: () => track.scrollBy({ left: -cardWidth(track), behavior: scrollBehavior() }),
      ArrowRight: () => track.scrollBy({ left: cardWidth(track), behavior: scrollBehavior() }),
      // Jumps to the ends: a smooth scroll across the whole squad would take seconds.
      Home: () => track.scrollTo({ left: 0 }),
      End: () => track.scrollTo({ left: track.scrollWidth }),
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    move()
  }

  // Mouse drag only: touch and pens scroll natively. Snapping pauses while the mouse drags.
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return
    const track = event.currentTarget
    drag.current = {
      pointer: event.pointerId,
      x: event.clientX,
      scroll: track.scrollLeft,
      moved: false,
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state || state.pointer !== event.pointerId) return
    const track = event.currentTarget
    const delta = event.clientX - state.x
    if (!state.moved && Math.abs(delta) < DRAG_THRESHOLD) return
    if (!state.moved) {
      state.moved = true
      track.setPointerCapture(event.pointerId)
      track.style.scrollSnapType = 'none'
      track.style.cursor = 'grabbing'
    }
    track.scrollLeft = state.scroll - delta
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (!state || state.pointer !== event.pointerId) return
    const track = event.currentTarget
    drag.current = null
    if (!state.moved) return
    if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId)
    track.style.cursor = ''
    // Back to snapping: the row settles on the nearest card.
    track.style.scrollSnapType = ''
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
        onScroll={measure}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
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
