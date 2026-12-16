'use client'

import { NextMatchCard } from '@/components/home/next-match-card'
import type { HomeTeam } from '@/components/home/types'
import { featuredFixtures, useNow } from '@/components/home/use-match-clock'

type TeamNextMatchProps = {
  team: HomeTeam
  /** Server render time in ms, the countdown's first frame. */
  renderedAt: number
}

/** The home page „Následující zápas" card for one team, with the ticking flip countdown. */
export function TeamNextMatch({ team, renderedAt }: TeamNextMatchProps) {
  const now = useNow(renderedAt)
  return (
    <NextMatchCard team={team} fixture={featuredFixtures(team.fixtures, now).featured} now={now} />
  )
}
