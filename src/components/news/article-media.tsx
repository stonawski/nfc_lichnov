import Image from 'next/image'

import { ButtonLink } from '@/components/button'
import { VideoEmbed } from '@/components/news/video-embed'
import type { NewsMediaItem } from '@/lib/news'
import { isClubNewsMedia, videoSource } from '@/lib/news-view'

const headingClass = 'mb-4 text-display-md text-forest md:mb-6'

/** Photos of a post: 2 columns, 3 from 768px. Each opens the full image in a new tab. */
export function ArticleImages({ images }: { images: NewsMediaItem[] }) {
  if (images.length === 0) return null

  return (
    <section aria-labelledby="fotografie">
      <h2 id="fotografie" className={headingClass}>
        Fotografie
      </h2>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
        {images.map((image, index) => (
          <li key={image.id}>
            <a
              href={image.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block aspect-[4/3] overflow-hidden bg-forest"
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="(min-width: 768px) 240px, 50vw"
                unoptimized={!isClubNewsMedia(image.url)}
                className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-brand motion-safe:group-hover:scale-[1.02]"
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
 * Videos of a post, 16:9. YouTube and Vimeo load only after a click; MP4 and WebM files play in
 * the browser's player, which fetches nothing before play (`preload="none"`). Other links open
 * on their site.
 */
export function ArticleVideos({ videos, title }: { videos: NewsMediaItem[]; title: string }) {
  const sources = videos.flatMap((video) => {
    const source = videoSource(video.url)
    return source ? [{ id: video.id, source }] : []
  })
  if (sources.length === 0) return null

  return (
    <section aria-labelledby="video">
      <h2 id="video" className={headingClass}>
        {sources.length === 1 ? 'Video' : 'Videa'}
      </h2>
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
                  className="aspect-video w-full bg-forest-2"
                />
              )}
              {source.kind === 'link' && (
                <ButtonLink href={source.href} external variant="outline">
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
