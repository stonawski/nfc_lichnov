'use client'

import { useEffect, useRef, useState } from 'react'

import { chipClass } from '@/components/chip'
import { NextMatchCard } from '@/components/home/next-match-card'
import { RecentCard } from '@/components/home/recent-card'
import type { HomeTeam } from '@/components/home/types'
import { featuredIndex, msToNextSecond } from '@/lib/countdown'
import { cx } from '@/lib/cx'

const CARDS_ID = 'zapasy-tymu'

/**
 * Current time in ms, ticking on every whole second after mount. The first render uses
 * `initial` (the server's render time), so the server HTML and hydration match.
 */
function useNow(initial: number): number {
  const [now, setNow] = useState(initial)

  useEffect(() => {
    let timer: number
    function tick() {
      const current = Date.now()
      setNow(current)
      timer = window.setTimeout(tick, msToNextSecond(current))
    }
    timer = window.setTimeout(tick, 0)
    return () => window.clearTimeout(timer)
  }, [])

  return now
}

/**
 * Whether the scrolling chip row has more chips to the right. Starts true so the fade is in the
 * server HTML on phones; it goes away once the row fits or is scrolled to the end.
 */
function useMoreToTheRight() {
  const ref = useRef<HTMLDivElement>(null)
  const [more, setMore] = useState(true)

  useEffect(() => {
    const row = ref.current
    if (!row) return
    const update = () => setMore(row.scrollLeft + row.clientWidth < row.scrollWidth - 1)
    // Also fires once on observe, with the real sizes.
    const observer = new ResizeObserver(update)
    observer.observe(row)
    row.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      row.removeEventListener('scroll', update)
    }
  }, [])

  return [ref, more] as const
}

type MatchSwitcherProps = {
  /** Every team's cards, loaded on the server: switching makes no request. */
  teams: HomeTeam[]
  initialSlug: string
  /** Server render time in ms, the countdown's first frame. */
  renderedAt: number
}

/**
 * Team chips and the two match cards of the selected team. The featured match follows the
 * clock: countdown, „Právě se hraje" for 120 minutes after kickoff, then the next match.
 */
export function MatchSwitcher({ teams, initialSlug, renderedAt }: MatchSwitcherProps) {
  const [slug, setSlug] = useState(initialSlug)
  const now = useNow(renderedAt)
  const [chipRow, moreChips] = useMoreToTheRight()
  const team = teams.find((candidate) => candidate.slug === slug) ?? teams[0]

  const index = featuredIndex(
    team.fixtures.map((fixture) => Date.parse(fixture.kickoff)),
    now,
  )
  const featured = index === -1 ? null : team.fixtures[index]
  const following = index === -1 ? [] : team.fixtures.slice(index + 1, index + 3)

  return (
    <>
      {/* Below 640px one scrolling row, edge to edge: the 20px padding lines the first chip up
          with the container, py-1 keeps focus outlines unclipped. From 640px chips wrap. */}
      <div className="relative">
        <div
          ref={chipRow}
          role="group"
          aria-label="Tým"
          className="-mx-5 -my-1 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:my-0 sm:snap-none sm:flex-wrap sm:overflow-visible sm:px-0 sm:py-0 [&::-webkit-scrollbar]:hidden"
        >
          {teams.map((candidate) => {
            const selected = candidate.slug === team.slug
            return (
              <button
                key={candidate.slug}
                type="button"
                aria-pressed={selected}
                aria-controls={CARDS_ID}
                onClick={() => setSlug(candidate.slug)}
                className={chipClass(
                  selected ? 'green' : 'outline',
                  cx(
                    'shrink-0 cursor-pointer snap-start whitespace-nowrap motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-brand',
                    !selected && 'hover:bg-paper-2',
                  ),
                )}
              >
                {candidate.name}
              </button>
            )
          })}
        </div>
        {moreChips && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -right-5 w-10 bg-linear-to-l from-paper to-paper/0 sm:hidden"
          />
        )}
      </div>

      <div id={CARDS_ID} className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]">
        <NextMatchCard team={team} fixture={featured} now={now} />
        <RecentCard team={team} following={following} />
      </div>
    </>
  )
}
