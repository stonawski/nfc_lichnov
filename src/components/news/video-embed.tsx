'use client'

import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/button'
import { PlayIcon } from '@/components/icons'
import { PhotoFallback } from '@/components/photo-fallback'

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
 * Click-to-load video, 16:9. Until the visitor clicks, the page makes no request to the
 * provider: the placeholder is our own fallback surface, not the provider's thumbnail. After
 * the click the player loads (with autoplay) and takes the focus.
 */
export function VideoEmbed({ provider, embedUrl, pageUrl, title }: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false)
  const player = useRef<HTMLIFrameElement>(null)

  useEffect(() => {
    if (playing) player.current?.focus()
  }, [playing])

  return (
    <div className="relative aspect-video overflow-hidden bg-forest-2">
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
        <>
          <PhotoFallback />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-paper">
            <Button variant="paper" onClick={() => setPlaying(true)}>
              <PlayIcon size={18} />
              Přehrát video
            </Button>
            <p className="max-w-[40ch] text-small text-paper/80">
              Video se načte ze služby {provider} až po kliknutí.{' '}
              <a
                href={pageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-paper"
              >
                Otevřít na {provider}
                <span className="sr-only"> (otevře se v novém okně)</span>
              </a>
            </p>
          </div>
        </>
      )}
    </div>
  )
}
