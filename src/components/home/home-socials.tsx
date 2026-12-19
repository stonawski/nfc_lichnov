import { SocialCards } from '@/components/club/social-cards'
import { Container } from '@/components/ui/container'
import { SectionHeading } from '@/components/ui/section-heading'
import { socialDescriptions, socialsText } from '@/content/socials'

const TITLE_ID = 'socialni-site'

/**
 * Social links on the home page (DESIGN.md v2, 6.2 and 7, Sociální sítě a e-shop): a white
 * section after recruitment with one card per profile from `src/config/club.ts`. Static, so it
 * has no loading or error state.
 */
export function HomeSocials() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-white py-16 md:py-24">
      <Container>
        <SectionHeading
          id={TITLE_ID}
          eyebrow={socialsText.eyebrow}
          title={socialsText.title}
          accent={socialsText.accent}
          lead={socialsText.lead}
        />
        <SocialCards className="mt-8" descriptions={socialDescriptions} />
      </Container>
    </section>
  )
}
