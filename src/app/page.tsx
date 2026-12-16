import { HomeHero } from '@/components/home/home-hero'
import { HomeMatches } from '@/components/home/home-matches'
import { HomePartners } from '@/components/home/home-partners'
import { HomeLatestNews } from '@/components/home/latest-news'
import { HomeRecruitment } from '@/components/home/recruitment'
import { HomeTeams } from '@/components/home/team-tiles'
import { HomeUpcomingMatches } from '@/components/home/upcoming-matches'
import { club } from '@/config/club'
import { type HeroArticle, getHeroArticle } from '@/lib/news'

export const revalidate = 300

/** A failed query shows the static hero rather than an error page. */
async function loadHeroArticle(): Promise<HeroArticle | null> {
  try {
    return await getHeroArticle()
  } catch (error) {
    console.error(error)
    return null
  }
}

export default async function HomePage() {
  const article = await loadHeroArticle()

  return (
    <>
      {/* The static hero brings its own visible h1; over a post the page title stays hidden. */}
      {article && <h1 className="sr-only">{club.shortName}</h1>}
      <HomeHero article={article} />
      <HomeMatches />
      <HomeUpcomingMatches />
      {/* The hero post does not repeat in the list. */}
      <HomeLatestNews excludeId={article?.id} />
      <HomeTeams />
      <HomeRecruitment />
      <HomePartners />
    </>
  )
}
