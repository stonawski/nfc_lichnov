import { club } from '@/config/club'
import { teamCompetitionLabel } from '@/config/competitions'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og'
import { getTeamBySlug } from '@/lib/teams'

/** Share image of a team page: the v2 card with the team photo, or the field photo. */
export const alt = `Tým ${club.shortName}`
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE
export const revalidate = 300

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const team = await getTeamBySlug((await params).slug)
  // Inactive teams have no page (see page.tsx), so no share image either.
  if (!team?.active) return new Response('Not found', { status: 404 })

  return renderOgCard({
    eyebrow: teamCompetitionLabel(team.slug),
    title: team.name,
    accent: `${club.shortName}.`,
    meta: 'Zápasy, tabulka a tréninky',
    photo: team.hero_image_url,
  })
}
