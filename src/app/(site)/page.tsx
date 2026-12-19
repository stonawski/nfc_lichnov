import type { Metadata } from 'next'
import { Suspense } from 'react'

import { HomeEshop } from '@/components/home/home-eshop'
import { HomeGallery, HomeGallerySkeleton } from '@/components/home/home-gallery'
import { HomeHero } from '@/components/home/home-hero'
import { HomeNews, HomeNewsSkeleton } from '@/components/home/home-news'
import { HomePlayers, HomePlayersSkeleton } from '@/components/home/home-players'
import { HomeStandings, HomeStandingsSkeleton } from '@/components/home/home-standings'
import { HomeTeamsSection, HomeTeamsSkeleton } from '@/components/home/home-teams'
import { HomeSocials } from '@/components/home/home-socials'
import { HomeRecruitment } from '@/components/home/recruitment'
import { HomeUpcomingMatches, HomeUpcomingSkeleton } from '@/components/home/upcoming-matches'
import { JsonLd } from '@/components/json-ld'
import { clubJsonLd } from '@/lib/json-ld'
import { SITE_URL } from '@/lib/site-url'

export const revalidate = 300

/** Title and description are the root layout's defaults. */
export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

/**
 * Home page in Daniel's order (DESIGN.md v2, 6.2): the hero with the match board, the news
 * scene, then Muži's table, the next matches of all teams, the teams, the gallery moment, the
 * Muži player strip, recruitment, the social profiles and the e-shop. Every data block loads on
 * its own: a slow or failing one shows its skeleton or error state without holding up the rest.
 * Partners: the strip above the footer (SiteChrome).
 */
export default function HomePage() {
  return (
    <>
      <JsonLd data={clubJsonLd(SITE_URL)} />
      <HomeHero />
      <Suspense fallback={<HomeNewsSkeleton />}>
        <HomeNews />
      </Suspense>
      <Suspense fallback={<HomeStandingsSkeleton />}>
        <HomeStandings />
      </Suspense>
      <Suspense fallback={<HomeUpcomingSkeleton />}>
        <HomeUpcomingMatches />
      </Suspense>
      <Suspense fallback={<HomeTeamsSkeleton />}>
        <HomeTeamsSection />
      </Suspense>
      <Suspense fallback={<HomeGallerySkeleton />}>
        <HomeGallery />
      </Suspense>
      <Suspense fallback={<HomePlayersSkeleton />}>
        <HomePlayers />
      </Suspense>
      <HomeRecruitment />
      <HomeSocials />
      <HomeEshop />
    </>
  )
}
