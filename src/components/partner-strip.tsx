import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import type { CSSProperties } from 'react'

import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { FadeRow } from '@/components/ui/fade-row'
import { fitLogo, type Partner, partners } from '@/config/partners'
import { cx } from '@/lib/cx'

const TITLE_ID = 'pas-partneru'

/**
 * Field 208 × 88 px, 248 × 96 px from 640 px; the logo keeps 12 px clear inside it. `relative`
 * keeps the link's sr-only note inside the scrolling row, which would otherwise widen the page.
 */
const fieldClass =
  'relative flex h-22 w-52 shrink-0 items-center justify-center rounded-md p-3 sm:h-24 sm:w-62'

/** The space a logo may fill inside its field: 184 × 64 px, 224 × 72 px from 640 px. */
const LOGO_BOX = { width: 184, height: 64 }
const LOGO_BOX_SM = { width: 224, height: 72 }

function Logo({ partner }: { partner: Partner }) {
  if (!partner.logo) {
    return (
      <span className="line-clamp-2 text-center type-small font-extrabold text-brand-900">
        {partner.name}
      </span>
    )
  }

  // An explicit size from the config's ratio: with `w-auto h-auto` a small file shrank to its
  // density-corrected pixels on a 2× screen.
  const box = fitLogo(partner.logo, LOGO_BOX.width, LOGO_BOX.height)
  const boxSm = fitLogo(partner.logo, LOGO_BOX_SM.width, LOGO_BOX_SM.height)
  const size = {
    '--logo-w': `${box.width}px`,
    '--logo-h': `${box.height}px`,
    '--logo-w-sm': `${boxSm.width}px`,
    '--logo-h-sm': `${boxSm.height}px`,
  } as CSSProperties
  return (
    <Image
      src={partner.logo.src}
      alt={partner.name}
      width={boxSm.width}
      height={boxSm.height}
      style={size}
      className="h-(--logo-h) w-(--logo-w) object-contain sm:h-(--logo-h-sm) sm:w-(--logo-w-sm)"
    />
  )
}

/**
 * The partner strip above the footer on every public page (DESIGN.md v2, 7, Patička a pás
 * partnerů): white, a sand-200 line on top, logos in full colour. It never moves by itself: below
 * 1024 px a row that scrolls sideways with edge fades that follow the scroll position, from
 * 1024 px a centred wrapped row. A logo with the partner's website links there.
 */
export function PartnerStrip() {
  if (partners.length === 0) return null

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="border-t border-sand-200 bg-white py-10 md:py-12"
    >
      <Container>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id={TITLE_ID} className="type-eyebrow text-brand-600">
            Partneři klubu
          </h2>
          <ButtonLink href="/klub/partneri" variant="light" size="sm" iconEnd={ArrowRight}>
            Všichni partneři
          </ButtonLink>
        </div>
      </Container>

      {/* Full width below 1024 px, so the row scrolls from edge to edge. */}
      <div className="mx-auto mt-6 max-w-[1240px] lg:px-8">
        <FadeRow
          className={cx(
            'scrollbar-none flex gap-2 overflow-x-auto px-5 md:px-8',
            'lg:flex-wrap lg:justify-center lg:overflow-visible lg:[mask-image:none] lg:px-0',
          )}
        >
          {partners.map((partner) => (
            <li key={partner.name} className="shrink-0">
              {partner.url ? (
                <a
                  href={partner.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cx(
                    fieldClass,
                    // The row clips overflow, so the focus outline sits inside the field.
                    'focus-visible:-outline-offset-2',
                    'hover:bg-sand-100 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
                  )}
                >
                  <Logo partner={partner} />
                  <span className="sr-only"> (otevře se v novém okně)</span>
                </a>
              ) : (
                <div className={fieldClass}>
                  <Logo partner={partner} />
                </div>
              )}
            </li>
          ))}
        </FadeRow>
      </div>
    </section>
  )
}
