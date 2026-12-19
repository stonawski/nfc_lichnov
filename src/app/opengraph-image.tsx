import { club } from '@/config/club'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og'

/**
 * Default share image of every page without its own (DESIGN.md: OG 1200 × 630). Articles,
 * galleries, teams and /nabor have their own opengraph-image.tsx with the same card.
 */
export const alt = `${club.shortName}: fotbal v Lichnově`
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function Image() {
  return renderOgCard({
    eyebrow: `Fotbalový klub od roku ${club.founded}`,
    title: 'Fotbal v',
    accent: 'Lichnově.',
    meta: 'Muži a mládež od předpřípravky po dorost',
  })
}
