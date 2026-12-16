import { Container } from '@/components/container'
import { PartnerStrip } from '@/components/home/partner-strip'
import { SectionHeader } from '@/components/home/section-header'

const TITLE_ID = 'partneri-klubu'

/** „Partneři klubu" on paper-2: the moving logo strip and a link to all partners. */
export function HomePartners() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-paper-2 py-16 md:py-24">
      <Container>
        <SectionHeader
          id={TITLE_ID}
          title="Partneři klubu"
          link={{ href: '/klub/partneri', label: 'Všichni partneři' }}
        />
        <PartnerStrip className="mt-8 md:mt-10" />
      </Container>
    </section>
  )
}
