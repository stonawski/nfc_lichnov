'use client'

import { useEffect, useState } from 'react'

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
  const team = teams.find((candidate) => candidate.slug === slug) ?? teams[0]

  const index = featuredIndex(
    team.fixtures.map((fixture) => Date.parse(fixture.kickoff)),
    now,
  )
  const featured = index === -1 ? null : team.fixtures[index]
  const following = index === -1 ? [] : team.fixtures.slice(index + 1, index + 3)

  return (
    <>
      <div role="group" aria-label="Tým" className="flex flex-wrap gap-2">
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
                  'cursor-pointer motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-brand',
                  !selected && 'hover:bg-paper-2',
                ),
              )}
            >
              {candidate.name}
            </button>
          )
        })}
      </div>

      <div id={CARDS_ID} className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,11fr)_minmax(0,9fr)]">
        <NextMatchCard team={team} fixture={featured} now={now} />
        <RecentCard team={team} following={following} />
      </div>
    </>
  )
}
