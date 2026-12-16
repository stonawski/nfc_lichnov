import Image from 'next/image'

import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'

const TITLE_ID = 'nabor-deti'

/**
 * Recruitment block over the Lichnov pitch photo, darkened by a flat 70 % ink layer (no green,
 * no gradient). Paper text is 6.0:1 and paper at 85 % 4.9:1 there, even on a white photo.
 */
export function HomeRecruitment() {
  return (
    <section aria-labelledby={TITLE_ID} className="relative isolate overflow-hidden bg-ink py-24">
      <Image
        src="/hero-lichnov-field.webp"
        alt=""
        fill
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink/70" />
      <Container className="flex justify-center text-center">
        <div className="max-w-[720px] text-paper">
          <h2 id={TITLE_ID} className="text-display-lg text-balance">
            Přiveď dítě na fotbal
          </h2>
          <p className="mt-4 text-body-lg text-paper/85 md:mt-5">
            Děti bereme od 5 let a trénujeme přímo v Lichnově. První trénink je zdarma na zkoušku.
          </p>
          <ButtonLink href="/nabor" variant="paper" chevron className="mt-8">
            Více o náboru
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
