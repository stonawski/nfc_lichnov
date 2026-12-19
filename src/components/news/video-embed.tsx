'use client'

import { Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'

type VideoEmbedProps = {
  provider: 'YouTube' | 'Vimeo'
  /** Player URL; requested only after the click. */
  embedUrl: string
  /** The video on the provider's site, for visitors who would rather not load the player. */
  pageUrl: string
  /** Accessible name of the player. */
  title: string
}

/**
 * Click-to-load video, 16:9 on brand-900, radius md. Until the visitor clicks, the page makes no
 * request to the provider: the placeholder is our own surface, not the provider's thumbnail.
 * After the click the player loads (with autoplay) and takes the focus.
 */
export function VideoEmbed({ provider, embedUrl, pageUrl, title }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false)
  const player = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    if (playing) player.current?.focus()
  }, [playing])

  return (
    <div className="relative aspect-video overflow-hidden rounded-md bg-brand-900">
      {playing ? (
        <iframe
          ref={player}
          src={embedUrl}
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
          <Button variant="on-dark" iconStart={Play} onClick={() => setPlaying(true)}>
            Přehrát video
          </Button>
          <p className="max-w-[40ch] type-small text-on-dark-muted">
            Video se načte ze služby {provider} až po kliknutí.{' '}
            <a
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-mint underline decoration-mint decoration-2 underline-offset-4 hover:text-white focus-visible:outline-white"
            >
              Otevřít na {provider}
              <span className="sr-only"> (otevře se v novém okně)</span>
            </a>
          </p>
        </div>
      )}
    </div>
  )
}
