'use client'

import { useState } from 'react'

import { NextFixtureCard, RecentCard } from '@/components/home/board-cards'
import type { HomeTeam } from '@/components/home/types'
import { featuredFixtures, useNow } from '@/components/home/use-match-clock'
import { Crest } from '@/components/ui/crest'
import { tabPanelProps } from '@/components/ui/tab-ids'
import { Tabs } from '@/components/ui/tabs'
import { club } from '@/config/club'
import { OUR_CREST } from '@/lib/match-view'

const ID_PREFIX = 'tym'

type MatchBoardProps = {
  /** Every team's cards, loaded on the server: switching makes no request. */
  teams: HomeTeam[]
  initialSlug: string
  /** Server render time in ms, the countdown's first frame. */
  renderedAt: number
}

/**
 * Home page match board (DESIGN.md v2, 7, Zápasy na homepage): the team switcher (segment group
 * on glass, a tablist), our crest with the selected team's name, then the two cards. Below
 * 1024 px the next match comes first, then the result; from 1024 px the result takes 7 of 12
 * columns on the left and the next match 5 on the right. The featured match follows the clock:
 * countdown, „Právě se hraje" for 120 minutes after kickoff, then the next match.
 */
export function MatchBoard({ teams, initialSlug, renderedAt }: MatchBoardProps) {
  const [slug, setSlug] = useState(initialSlug)
  const now = useNow(renderedAt)
  const team = teams.find((candidate) => candidate.slug === slug) ?? teams[0]
  const { featured, following } = featuredFixtures(team.fixtures, now)

  return (
    <div>
      {/* Switcher first in the DOM (and on phones); from 1024 px the team name sits left of it. */}
      <div className="flex flex-col gap-4 lg:flex-row-reverse lg:items-center lg:justify-between lg:gap-8">
        <Tabs
          label="Vyber tým"
          idPrefix={ID_PREFIX}
          items={teams.map((candidate) => ({
            id: candidate.slug,
            label: candidate.name,
            team: candidate.slug,
          }))}
          value={team.slug}
          onChange={setSlug}
          look="segment"
          surface="glass"
          className="lg:flex lg:min-w-0 lg:flex-1 lg:justify-end"
        />
        <p className="flex shrink-0 items-center gap-3">
          <Crest name={club.shortName} src={OUR_CREST} size="sm" />
          <span className="type-subtitle text-brand-900">{team.name}</span>
        </p>
      </div>

      <div
        {...tabPanelProps(ID_PREFIX, team.slug)}
        className="mt-4 grid gap-4 rounded-xl lg:grid-cols-12 lg:gap-6"
      >
        <NextFixtureCard
          team={team}
          fixture={featured}
          now={now}
          className="lg:col-span-5 lg:col-start-8 lg:row-start-1"
        />
        <RecentCard
          team={team}
          following={following}
          className="lg:col-span-7 lg:col-start-1 lg:row-start-1"
        />
      </div>
    </div>
  )
}
