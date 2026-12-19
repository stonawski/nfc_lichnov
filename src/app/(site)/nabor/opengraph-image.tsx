import { recruitmentPhoto } from '@/config/recruitment'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og'
import { getHomeTeams } from '@/lib/teams'

/**
 * Share image of /nabor (parents share it in their groups): the v2 card with the page's own
 * heading and the photo of the youngest youth team that has one, else the field photo.
 */
export const alt = 'Přiveď dítě na fotbal do NFC Lichnov'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE
export const revalidate = 3600

export default async function Image() {
  let photo: string | null = null
  try {
    photo = recruitmentPhoto(await getHomeTeams())
  } catch (error) {
    // Without the teams the card still renders, with the field photo.
    console.error(error)
  }

  return renderOgCard({
    eyebrow: 'Nábor dětí',
    title: 'Přiveď dítě',
    accent: 'na fotbal.',
    meta: 'Trénujeme v Lichnově · první trénink zdarma',
    photo,
  })
}
