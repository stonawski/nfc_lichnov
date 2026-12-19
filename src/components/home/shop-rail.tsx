'use client'

import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import { type KeyboardEvent, useId } from 'react'

import { IconButton } from '@/components/ui/button'
import { scrollBehavior, useRail } from '@/components/ui/use-rail'
import { formatPrice, type ShopProduct } from '@/content/eshop'
import { cx } from '@/lib/cx'

/**
 * A product card (DESIGN.md v2, 7, Sociální sítě a e-shop): 280 to 328 × 480 to 512 px, white,
 * radius lg, the price in a chip over the photo, the name as h3 and a round 44 px arrow. The whole
 * card links to the product in the shop (new tab). The photo is decoration: the name says what it
 * is.
 */
function ProductCard({ product }: { product: ShopProduct }) {
  const price = formatPrice(product.price)
  return (
    <a
      href={product.href}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      className={cx(
        'group flex h-120 w-70 flex-col overflow-hidden rounded-lg border border-sand-200 bg-white shadow-sm sm:h-128 sm:w-78 xl:w-82',
        'hover:shadow-soft motion-safe:transition-[translate,box-shadow] motion-safe:duration-200 motion-safe:ease-out motion-safe:hover:-translate-y-0.5',
      )}
    >
      <div className="relative min-h-0 flex-1 p-6 pt-14">
        <span
          aria-hidden="true"
          className="absolute top-4 left-4 rounded-full bg-card px-3 py-1 type-small font-extrabold text-brand-900 tabular-nums ring-1 ring-brand-900/10 ring-inset"
        >
          {price}
        </span>
        <div className="relative h-full">
          <Image
            src={product.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 280px, (min-width: 640px) 264px, 232px"
            draggable={false}
            className="object-contain motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out motion-safe:group-hover:scale-[1.02]"
          />
        </div>
      </div>
      <div className="flex items-end justify-between gap-4 border-t border-sand-200 p-6">
        <div className="min-w-0">
          <p className="type-eyebrow text-brand-600">{product.category}</p>
          <h3 className="mt-2 type-h3 text-balance text-brand-900">{product.title}</h3>
          <p className="sr-only">Cena {price}</p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-900 ring-1 ring-brand-900/10 ring-inset group-hover:bg-brand-900 group-hover:text-white motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out"
        >
          <ArrowUpRight size={20} />
        </span>
      </div>
      <span className="sr-only"> (otevře se v novém okně)</span>
    </a>
  )
}

type ShopRailProps = {
  products: readonly ShopProduct[]
  /** One line under the row, such as where the current prices are. */
  note: string
}

/**
 * The e-shop's product row: scrolls by touch, mouse drag and the 44 px arrows (hidden when every
 * card fits). Each card is a link, so Tab walks through them; the arrow keys move between cards
 * and Home and End jump to the ends. Below 1024 px the row runs to the screen edges; from 1024 px
 * it runs to the right screen edge by `--bleed`, which the section sets (the distance from the
 * content edge to the screen edge) and clips. The right edge fades into the section while more
 * cards follow (DESIGN.md v2, 6.1).
 */
export function ShopRail({ products, note }: ShopRailProps) {
  const trackId = useId()
  const { trackRef, edges, page, trackProps } = useRail<HTMLDivElement>()

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    const links = Array.from(event.currentTarget.querySelectorAll('a'))
    const index = links.findIndex((link) => link === document.activeElement)
    if (index < 0) return
    const targets: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: links.length - 1,
    }
    const target = links[targets[event.key] ?? -1]
    if (!target) return
    event.preventDefault()
    target.focus({ preventScroll: true })
    target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: scrollBehavior() })
  }

  return (
    <div className="min-w-0">
      <div className="mb-2 flex min-h-11 items-center justify-between gap-4">
        <p className="type-eyebrow text-ink-500">Vybrané produkty</p>
        {!edges.fits && (
          <div className="flex gap-2">
            <IconButton
              label="Předchozí produkty"
              icon={ChevronLeft}
              aria-controls={trackId}
              disabled={edges.start}
              onClick={() => page(-1)}
            />
            <IconButton
              label="Další produkty"
              icon={ChevronRight}
              aria-controls={trackId}
              disabled={edges.end}
              onClick={() => page(1)}
            />
          </div>
        )}
      </div>

      <div
        id={trackId}
        ref={trackRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Vybrané produkty z e-shopu"
        {...trackProps}
        className={cx(
          'scrollbar-none cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain select-none',
          // Room for the hover lift and the shadows, which the scroll box would clip.
          '-mb-8 pt-2 pb-8',
          // Below 1024 px from screen edge to screen edge (Container padding).
          '-mx-5 scroll-px-5 px-5 md:-mx-8 md:scroll-px-8 md:px-8',
          // From 1024 px 24 px into the gap on the left (shadows), to the screen edge on the right.
          'lg:-ml-6 lg:scroll-pl-6 lg:pl-6',
          'lg:mr-[calc(var(--bleed)*-1)] lg:scroll-pr-(--bleed) lg:pr-(--bleed)',
          !edges.end && !edges.fits && 'scroll-fade-x',
        )}
      >
        <ul className="flex w-max gap-4" onKeyDown={onKeyDown}>
          {products.map((product) => (
            <li key={product.id} className="shrink-0 snap-start">
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </div>

      <p className="relative mt-4 type-small text-ink-500">{note}</p>
    </div>
  )
}
