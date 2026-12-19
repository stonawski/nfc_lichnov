import { ShoppingBag } from 'lucide-react'

import { ShopRail } from '@/components/home/shop-rail'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { TwoTone } from '@/components/ui/heading'
import { club } from '@/config/club'
import { eshopText, shopProducts } from '@/content/eshop'

const TITLE_ID = 'klubovy-eshop'

/**
 * E-shop on the home page (DESIGN.md v2, 6.2 and 7, Sociální sítě a e-shop), only because the
 * club has a real shop (`club.eshopUrl`). A white section with a sand-200 line on top (it
 * follows the white social section), the giant „FANSHOP" in brand-500 /14 as decoration, the
 * heading and the shop button on the left and the product row on the right (under the heading
 * below 1024 px). The text keeps the page's content edge; the product row runs on to the right
 * screen edge (`--bleed`, clipped by the section), up to Daniel's 1480 px and beyond. The product
 * list is static content (`src/content/eshop.ts`), so the section has no loading or error state.
 */
export function HomeEshop() {
  if (!club.eshopUrl || shopProducts.length === 0) return null

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="relative overflow-hidden border-t border-sand-200 bg-white py-16 [--bleed:calc(max(0px,(100vw-1240px)/2)+2rem)] md:py-24"
    >
      <Container className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-8 left-2 block text-[clamp(9rem,20vw,20rem)] leading-[0.8] font-black tracking-[-0.07em] whitespace-nowrap text-brand-500/14 select-none md:-top-12"
        >
          FANSHOP
        </span>

        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[344px_minmax(0,1fr)]">
          <div className="lg:self-center">
            <p className="mb-3 flex items-center gap-2 type-eyebrow text-brand-600">
              <ShoppingBag size={16} aria-hidden="true" className="shrink-0" />
              {eshopText.eyebrow}
            </p>
            <h2 id={TITLE_ID} className="type-h2 text-balance">
              <TwoTone title={eshopText.title} accent={eshopText.accent} />
            </h2>
            <p className="mt-4 max-w-[52ch] type-body text-ink-500">{eshopText.lead}</p>
            <ButtonLink href={club.eshopUrl} external className="mt-8">
              Otevřít e-shop
            </ButtonLink>
          </div>

          <ShopRail products={shopProducts} note={eshopText.note} />
        </div>
      </Container>
    </section>
  )
}
