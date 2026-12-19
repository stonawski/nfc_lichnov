'use client'

import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { type KeyboardEvent, useRef, useState } from 'react'

import { PublishedDate } from '@/components/news/published-date'
import { ButtonLink } from '@/components/ui/button'
import { newsCategoryLabel } from '@/config/news'
import { cx } from '@/lib/cx'
import type { NewsTeaser } from '@/lib/news'
import { articleHref, isClubNewsMedia } from '@/lib/news-view'
import { pluralForm } from '@/lib/plural'

const FIELD_PHOTO = '/hero-lichnov-field.webp'
const TITLE_ID = 'aktuality-nadpis'
const PANEL_ID = 'aktuality-panel'

const tabId = (id: string) => `aktualita-${id}`

/** Arrow keys move the selection: left and right on phones, up and down in the desktop column. */
const STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/** Thumbnail 88 × 64 px; posts without a cover get the field photo on brand-900. */
function Thumbnail({ post }: { post: NewsTeaser }) {
  return (
    <span className="relative block h-16 w-22 shrink-0 overflow-hidden rounded-sm bg-brand-900 ring-1 ring-white/16">
      <Image
        src={post.coverImage ?? FIELD_PHOTO}
        alt=""
        fill
        sizes="88px"
        unoptimized={post.coverImage ? !isClubNewsMedia(post.coverImage) : undefined}
        className={cx('object-cover', !post.coverImage && 'opacity-50')}
      />
    </span>
  )
}

/**
 * News scene (DESIGN.md v2, 7, Scéna aktualit): brand-950 across the full width, 800 px high from
 * 1024 px. Left the selected post over its masked photo, right a list of up to five posts to pick
 * from (a tablist: click and keyboard, never hover). On phones the list scrolls sideways.
 */
export function NewsScene({ posts }: { posts: NewsTeaser[] }) {
  const [activeId, setActiveId] = useState(posts[0].id)
  const listRef = useRef<HTMLDivElement>(null)
  const active = posts.find((post) => post.id === activeId) ?? posts[0]

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const last = posts.length - 1
    const next =
      event.key in STEP
        ? (index + STEP[event.key] + posts.length) % posts.length
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? last
            : null
    if (next === null) return

    event.preventDefault()
    setActiveId(posts[next].id)
    const tab = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next]
    tab?.focus()
    tab?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="relative isolate overflow-hidden bg-brand-950 text-white"
    >
      <h2 id={TITLE_ID} className="sr-only">
        Aktuality
      </h2>
      <div className="lg:grid lg:min-h-200 lg:grid-cols-[minmax(0,1fr)_344px] xl:grid-cols-[minmax(0,1fr)_392px]">
        <div
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={tabId(active.id)}
          className="relative isolate flex min-h-120 flex-col justify-end pt-16 sm:min-h-140 lg:min-h-200"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute inset-x-0 top-0 h-[64%] news-scene-mask lg:top-[6%] lg:left-[16%] lg:h-[62%]">
              <Image
                key={active.id}
                src={active.coverImage ?? FIELD_PHOTO}
                alt=""
                fill
                sizes="(min-width: 1024px) 60vw, 100vw"
                unoptimized={active.coverImage ? !isClubNewsMedia(active.coverImage) : undefined}
                className={cx(
                  'object-cover motion-safe:animate-fade-in',
                  !active.coverImage && 'opacity-60',
                )}
              />
            </div>
            <div className="absolute inset-0 news-scene-glow" />
          </div>

          {/* The veil spans the whole column, so it reads as a band rather than a box. Keyed so
              the text fades in with the photo when the selection changes. */}
          <div
            key={active.id}
            className="photo-scrim px-5 pb-12 photo-scrim-deep motion-safe:animate-fade-in md:px-8 lg:pr-10 lg:pb-20 lg:pl-[max(2rem,calc((100vw-1240px)/2+2rem))]"
          >
            <div className="max-w-[720px]">
              <div className="flex flex-wrap items-center gap-3">
                <span aria-hidden="true" className="h-0.5 w-8 rounded-full bg-mint" />
                <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 type-eyebrow text-mint ring-1 ring-white/16 ring-inset">
                  {newsCategoryLabel(active.category)}
                </span>
                <PublishedDate
                  publishedAt={active.publishedAt}
                  className="type-small text-on-dark-muted tabular-nums"
                />
              </div>
              <h3 className="mt-5 type-h2 text-balance text-white">{active.title}</h3>
              {active.excerpt && (
                <p className="mt-4 line-clamp-2 max-w-[60ch] type-body text-white">
                  {active.excerpt}
                </p>
              )}
              <ButtonLink
                href={articleHref(active)}
                variant="on-dark"
                iconEnd={ArrowRight}
                className="mt-6"
              >
                Přečíst článek
              </ButtonLink>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col bg-brand-950 lg:border-l lg:border-white/10">
          <div className="flex items-center justify-between gap-4 border-y border-white/10 px-5 py-4 md:px-8 lg:border-t-0 lg:px-6 lg:py-6">
            <span className="type-eyebrow text-on-dark-muted">Vyber aktualitu</span>
            <span className="type-meta text-on-dark-subtle tabular-nums">
              {posts.length} {pluralForm(posts.length, ['článek', 'články', 'článků'])}
            </span>
          </div>
          <div
            ref={listRef}
            role="tablist"
            aria-label="Vyber aktualitu"
            className="scrollbar-none flex overflow-x-auto scroll-fade-x lg:flex-1 lg:flex-col lg:overflow-visible lg:[mask-image:none]"
          >
            {posts.map((post, index) => {
              const selected = post.id === active.id
              return (
                <button
                  key={post.id}
                  type="button"
                  role="tab"
                  id={tabId(post.id)}
                  aria-selected={selected}
                  aria-controls={PANEL_ID}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveId(post.id)}
                  onKeyDown={(event) => onKeyDown(event, index)}
                  className={cx(
                    'relative flex w-72 shrink-0 items-center gap-4 border-r border-white/10 px-5 py-4 text-left focus-visible:-outline-offset-2 focus-visible:outline-white lg:min-h-28 lg:w-full lg:border-r-0 lg:border-b lg:px-6',
                    'motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
                    selected ? 'bg-brand-900' : 'hover:bg-white/6',
                  )}
                >
                  {selected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-1 bg-mint lg:inset-y-0 lg:right-auto lg:h-auto lg:w-1"
                    />
                  )}
                  <Thumbnail post={post} />
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="type-eyebrow text-mint">
                      {newsCategoryLabel(post.category)}
                    </span>
                    <span className="line-clamp-2 text-[0.875rem] leading-snug font-extrabold text-white">
                      {post.title}
                    </span>
                    <PublishedDate
                      publishedAt={post.publishedAt}
                      className="type-meta text-on-dark-subtle tabular-nums"
                    />
                  </span>
                </button>
              )
            })}
          </div>
          <Link
            href="/aktuality"
            className="flex min-h-14 items-center justify-between gap-3 border-t border-white/10 px-5 py-4 type-button-sm text-white hover:bg-white/6 focus-visible:-outline-offset-2 focus-visible:outline-white motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out md:px-8 lg:px-6"
          >
            Všechny aktuality
            <ArrowRight size={16} aria-hidden="true" className="shrink-0" />
          </Link>
        </div>
      </div>
    </section>
  )
}
