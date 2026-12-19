import { ArrowRight } from 'lucide-react'
import Image from 'next/image'

import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { TwoTone } from '@/components/ui/heading'

const TITLE_ID = 'nabor-deti'

/**
 * Recruitment on the home page: a brand-900 panel (radius 2xl) on sand-100. The text stands on the
 * plain panel; the field photo beside it (below it on phones) is decoration and carries no text.
 */
export function HomeRecruitment() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-sand-100 py-16 md:py-24">
      <Container>
        <div className="grid grid-cols-1 overflow-hidden rounded-xl bg-brand-900 text-white sm:rounded-2xl lg:grid-cols-2">
          <div className="px-6 py-10 sm:px-10 md:py-14 lg:px-14 lg:py-20">
            <p className="mb-3 type-eyebrow text-mint">Nábor dětí</p>
            <h2 id={TITLE_ID} className="type-h2 text-balance">
              <TwoTone title="Přiveď dítě" accent="na fotbal." onDark />
            </h2>
            <p className="mt-4 max-w-[52ch] type-body text-on-dark-muted">
              Děti bereme od 5 let a trénujeme přímo v Lichnově. První trénink je zdarma na zkoušku.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/nabor" variant="on-dark" iconEnd={ArrowRight}>
                Více o náboru
              </ButtonLink>
              <ButtonLink href="/kontakt" variant="ghost">
                Kontakt
              </ButtonLink>
            </div>
          </div>
          <div aria-hidden="true" className="relative min-h-60 sm:min-h-72 lg:min-h-full">
            <Image
              src="/hero-lichnov-field.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 620px, 100vw"
              className="object-cover object-[66%_center] brightness-108 contrast-92 saturate-82"
            />
            <div className="absolute inset-0 bg-linear-to-b from-brand-900 via-brand-900/10 to-brand-900/0 lg:bg-linear-to-r" />
          </div>
        </div>
      </Container>
    </section>
  )
}
