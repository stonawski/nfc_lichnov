'use client'

import { ArrowRight, ChevronLeft, ChevronRight, Images } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

import { ButtonLink, IconButton } from '@/components/ui/button'
import { TwoTone } from '@/components/ui/heading'
import { isClubGalleryMedia, stepIndex } from '@/lib/gallery-view'

export type MomentAlbum = {
  slug: string
  title: string
  href: string
  cover: string
  /** "12. října 2026 · 24 fotek" */
  meta: string
}

type GalleryMomentProps = {
  albums: MomentAlbum[]
  titleId: string
  /** Two-tone H2; the home page's „Život klubu / v obrazech." by default. */
  title?: string
  accent?: string
  /** Sentence under the heading. */
  text?: string
  /** The button at the bottom; /galerie by default. */
  link?: { href: string; label: string }
}

/**
 * Gallery moment (DESIGN.md v2, 7, Galerie): an album cover in a brand-900 panel (radius 2xl, 84 %
 * wide from 1024 px) under a dark card with the heading, the selected album and „Otevřít
 * fotogalerii". The photo never changes by itself; the 44 px arrows switch the album. With one
 * album (the club grounds page) the arrows and the counter stay away.
 */
export function GalleryMoment({
  albums,
  titleId,
  title = 'Život klubu',
  accent = 'v obrazech.',
  text = 'Zápasy, turnaje, tréninky i chvíle mimo hřiště. Fotky z alb klubu na jednom místě.',
  link = { href: '/galerie', label: 'Otevřít fotogalerii' },
}: GalleryMomentProps) {
  const [index, setIndex] = useState(0)
  const album = albums[index]
  const many = albums.length > 1

  return (
    <div className="relative lg:flex lg:min-h-148 lg:items-center">
      <div className="relative h-90 overflow-hidden rounded-xl bg-brand-900 shadow-lg sm:h-108 sm:rounded-2xl lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[84%]">
        <Image
          key={album.slug}
          src={album.cover}
          alt=""
          fill
          sizes="(min-width: 1280px) 990px, (min-width: 1024px) 84vw, 100vw"
          unoptimized={!isClubGalleryMedia(album.cover)}
          className="object-cover brightness-96 contrast-97 saturate-94 motion-safe:animate-fade-in"
        />
      </div>

      <div className="relative mx-3 -mt-24 rounded-lg border border-white/10 bg-brand-900 p-6 text-white shadow-lg sm:mx-5 sm:rounded-xl sm:p-8 lg:m-0 lg:w-108 lg:p-10">
        <span className="flex size-12 items-center justify-center rounded-sm bg-white/10">
          <Images size={24} aria-hidden="true" />
        </span>
        <p className="mt-6 type-eyebrow text-mint">Fotogalerie</p>
        <h2 id={titleId} className="mt-3 type-h2 text-balance">
          <TwoTone title={title} accent={accent} onDark />
        </h2>
        <p className="mt-4 type-body text-on-dark-muted">{text}</p>

        <div className="mt-6 border-t border-white/10 pt-5">
          <p className="type-eyebrow text-on-dark-muted tabular-nums">
            {many ? 'Vybrané album' : 'Album'}
            {many && (
              <>
                {' '}
                · {index + 1} / {albums.length}
              </>
            )}
          </p>
          <div aria-live="polite">
            {/* 44 px target (the title alone is 24 px tall, „Týmy" 51 px wide); the arrow shows
                it is a link on touch screens, where the hover underline never appears. */}
            <p className="mt-2 type-subtitle">
              <Link
                href={album.href}
                className="group -my-2.5 inline-flex min-h-11 min-w-11 items-center gap-2 focus-visible:outline-white"
              >
                <span className="underline decoration-transparent decoration-2 underline-offset-4 group-hover:decoration-mint motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out">
                  {album.title}
                </span>
                <ArrowRight size={20} aria-hidden="true" className="shrink-0 text-mint" />
              </Link>
            </p>
            <p className="mt-1 type-meta text-on-dark-muted tabular-nums">{album.meta}</p>
          </div>
          {many && (
            <div className="mt-4 flex gap-2">
              <IconButton
                onDark
                label="Předchozí album"
                icon={ChevronLeft}
                onClick={() => setIndex(stepIndex(index, -1, albums.length))}
              />
              <IconButton
                onDark
                label="Další album"
                icon={ChevronRight}
                onClick={() => setIndex(stepIndex(index, 1, albums.length))}
              />
            </div>
          )}
        </div>

        <ButtonLink href={link.href} variant="on-dark" iconEnd={ArrowRight} className="mt-8">
          {link.label}
        </ButtonLink>
      </div>
    </div>
  )
}
