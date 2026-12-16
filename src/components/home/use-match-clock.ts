import { useEffect, useState } from 'react'

import type { HomeFixture } from '@/components/home/types'
import { featuredIndex, msToNextSecond } from '@/lib/countdown'

/**
 * Current time in ms, ticking on every whole second after mount. The first render uses
 * `initial` (the server's render time), so the server HTML and hydration match.
 */
export function useNow(initial: number): number {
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
 * The fixture the card shows at `now` (countdown, then „Právě se hraje" for 120 minutes, then
 * the next one) and the two after it, for „Na programu".
 */
export function featuredFixtures(
  fixtures: HomeFixture[],
  now: number,
): { featured: HomeFixture | null; following: HomeFixture[] } {
  const index = featuredIndex(
    fixtures.map((fixture) => Date.parse(fixture.kickoff)),
    now,
  )
  return index === -1
    ? { featured: null, following: [] }
    : { featured: fixtures[index], following: fixtures.slice(index + 1, index + 3) }
}
