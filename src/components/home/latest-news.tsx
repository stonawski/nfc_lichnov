import Image from 'next/image'
import Link from 'next/link'

import { ButtonLink } from '@/components/button'
import { Container } from '@/components/container'
import { NewsTile } from '@/components/news/news-tile'
import { PublishedDate } from '@/components/news/published-date'
import { PhotoFallback } from '@/components/photo-fallback'
import { cx } from '@/lib/cx'
import { type NewsTeaser, getLatestNews } from '@/lib/news'
import { articleHref } from '@/lib/news-view'

const TITLE_ID = 'nejnovejsi-zpravy'
/** The large tile and up to three posts in the panel. */
const LIMIT = 4

/** Forest panel „Další aktuality": up to three more posts with a 96×72 thumbnail. */
function MorePanel({ posts }: { posts: NewsTeaser[] }) {
  return (
    <section aria-labelledby="dalsi-aktuality" className="bg-forest p-6 text-paper md:p-8">
      <h3 id="dalsi-aktuality" className="text-eyebrow">
        Další aktuality
      </h3>
      <ul className="mt-4 divide-y divide-forest-2">
        {posts.map((post) => (
          <li key={post.id}>
            <Link
              href={articleHref(post)}
              className="group -mx-3 flex items-start gap-4 px-3 py-4 hover:bg-forest-2 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-brand"
            >
              <span className="relative block h-[72px] w-24 shrink-0 overflow-hidden bg-forest-2">
                {post.coverImage ? (
                  <Image src={post.coverImage} alt="" fill sizes="96px" className="object-cover" />
                ) : (
                  <PhotoFallback />
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="text-[18px] leading-snug font-bold">{post.title}</span>
                <PublishedDate
                  publishedAt={post.publishedAt}
                  className="text-small text-paper/70"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * „Nejnovější zprávy": published posts without the one in the hero. One large tile and the
 * „Další aktuality" panel; a single post spans the full width; no posts, no section.
 */
export async function HomeLatestNews({ excludeId }: { excludeId?: string }) {
  let posts: NewsTeaser[] = []
  try {
    posts = await getLatestNews(LIMIT, excludeId)
  } catch (error) {
    console.error(error)
  }
  if (posts.length === 0) return null

  const [lead, ...more] = posts

  return (
    <section aria-labelledby={TITLE_ID} className="bg-paper-2 py-16 md:py-24">
      <Container>
        <h2 id={TITLE_ID} className="text-display-lg text-forest">
          Nejnovější zprávy
        </h2>
        <div
          className={cx(
            'mt-6 grid gap-6 md:mt-8',
            more.length > 0 && 'lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]',
          )}
        >
          <NewsTile post={lead} layout={more.length === 0 ? 'wide' : 'side'} />
          {more.length > 0 && <MorePanel posts={more} />}
        </div>
        <div className="mt-10 flex justify-center md:mt-12">
          <ButtonLink href="/aktuality" variant="forest" chevron>
            Všechny články
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
