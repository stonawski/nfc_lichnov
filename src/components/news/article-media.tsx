import { Images, type LucideIcon, Play } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'

import { VideoEmbed } from '@/components/news/video-embed'
import { ButtonLink } from '@/components/ui/button'
import type { NewsMediaItem } from '@/lib/news'
import { isClubNewsMedia, videoSource } from '@/lib/news-view'

/** Heading of a media block: an h2 in the h3 look with its icon in brand-500. */
function MediaHeading({
  id,
  icon: Icon,
  children,
}: {
  id: string
  icon: LucideIcon
  children: ReactNode
}) {
  return (
    <h2 id={id} className="mb-6 flex items-center gap-3 type-h3 text-brand-900">
      <Icon size={24} aria-hidden="true" className="shrink-0 text-brand-500" />
      {children}
    </h2>
  )
}

/**
 * Photos of a post (DESIGN.md v2, 7, Detail článku): two columns, 4:3, radius md, zoom 1.02 on
 * hover. Each opens the full image in a new tab.
 */
export function ArticleImages({ images }: { images: NewsMediaItem[] }) {
  if (images.length === 0) return null

  return (
    <section aria-labelledby="fotografie">
      <MediaHeading id="fotografie" icon={Images}>
        Fotografie
      </MediaHeading>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4">
        {images.map((image, index) => (
          <li key={image.id}>
            <a
              href={image.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[4/3] overflow-hidden rounded-md bg-sand-100"
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="(min-width: 768px) 340px, 50vw"
                unoptimized={!isClubNewsMedia(image.url)}
                className="object-cover motion-safe:transition-transform motion-safe:duration-420 motion-safe:ease-out motion-safe:group-hover:scale-[1.02]"
              />
              <span className="sr-only">
                Fotografie {index + 1} z {images.length} (otevře se v novém okně)
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * Videos of a post, 16:9 on brand-900, the full column wide. YouTube and Vimeo load only after a
 * click; MP4 and WebM files play in the browser's player, which fetches nothing before play
 * (`preload="none"`). Other links open on their site.
 */
export function ArticleVideos({ videos, title }: { videos: NewsMediaItem[]; title: string }) {
  const sources = videos.flatMap((video) => {
    const source = videoSource(video.url)
    return source ? [{ id: video.id, source }] : []
  })
  if (sources.length === 0) return null

  return (
    <section aria-labelledby="video">
      <MediaHeading id="video" icon={Play}>
        {sources.length === 1 ? 'Video' : 'Videa'}
      </MediaHeading>
      <ul className="flex flex-col gap-6">
        {sources.map(({ id, source }, index) => {
          const name = sources.length === 1 ? `Video: ${title}` : `Video ${index + 1}: ${title}`
          return (
            <li key={id}>
              {source.kind === 'embed' && (
                <VideoEmbed
                  provider={source.provider}
                  embedUrl={source.embedUrl}
                  pageUrl={source.pageUrl}
                  title={name}
                />
              )}
              {source.kind === 'file' && (
                <video
                  src={source.src}
                  controls
                  playsInline
                  preload="none"
                  aria-label={name}
                  className="aspect-video w-full rounded-md bg-brand-900"
                />
              )}
              {source.kind === 'link' && (
                <ButtonLink href={source.href} external variant="light">
                  Otevřít video
                </ButtonLink>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
