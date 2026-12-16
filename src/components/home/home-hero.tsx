import Image from 'next/image'

import { ButtonLink } from '@/components/button'
import { Chip } from '@/components/chip'
import { Container } from '@/components/container'
import { newsCategoryLabel } from '@/config/news'
import type { HeroArticle } from '@/lib/news'
import { articleHref } from '@/lib/news-view'

/** Lichnov pitch, for posts without a cover and for the static fallback. */
const FALLBACK_PHOTO = '/hero-lichnov-field.webp'

const TITLE_ID = 'hero-nadpis'

/**
 * DESIGN.md section 6 (Hero): the latest post over a full-width photo, min 640px and at most
 * 85svh on desktop (16:9 until then), 70svh on mobile. Ink readability gradients only
 * (`hero-scrim`), no green. Without any published post it shows a static club intro.
 */
export function HomeHero({ article }: { article: HeroArticle | null }) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="relative isolate flex min-h-[70svh] flex-col justify-end overflow-hidden bg-forest md:h-[min(56.25vw,85svh)] md:min-h-[640px]"
    >
      <Image
        src={article?.coverImage ?? FALLBACK_PHOTO}
        alt=""
        fill
        preload
        fetchPriority="high"
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 hero-scrim" />

      <Container className="pt-28 pb-10 md:pb-16">
        <div className="max-w-[720px] text-paper">
          {article ? (
            <>
              <Chip>{newsCategoryLabel(article.category)}</Chip>
              <h2 id={TITLE_ID} className="mt-4 text-display-xl text-balance md:mt-5">
                {article.title}
              </h2>
              <ButtonLink
                href={articleHref(article)}
                variant="paper"
                chevron
                className="mt-6 md:mt-8"
              >
                Přečíst více
              </ButtonLink>
            </>
          ) : (
            <>
              <h1 id={TITLE_ID} className="text-display-xl text-balance">
                Fotbal v Lichnově
              </h1>
              <p className="mt-4 max-w-[60ch] text-body-lg md:mt-5">
                Šest týmů od předpřípravky po muže. Okresní přebor, mládež a parta, která drží klub
                přes 60 let.
              </p>
              <ButtonLink href="/nabor" variant="paper" chevron className="mt-6 md:mt-8">
                Nábor dětí
              </ButtonLink>
            </>
          )}
        </div>
      </Container>
    </section>
  )
}
