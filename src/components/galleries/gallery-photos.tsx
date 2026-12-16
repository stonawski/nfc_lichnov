'use client'

import Image from 'next/image'
import { type MouseEvent, useCallback, useEffect, useRef, useSyncExternalStore } from 'react'

import { Lightbox } from '@/components/galleries/lightbox'
import {
  type GalleryPhoto,
  isClubGalleryMedia,
  parsePhotoHash,
  photoHash,
} from '@/lib/gallery-view'

/**
 * The open photo lives in the URL hash (`#foto-3`), so a photo can be linked and the back
 * button closes the lightbox. `pushState` and `replaceState` fire no event; this one tells the
 * component to read the hash again.
 */
const HASH_WRITTEN = 'gallery:hash'

/** Marks the history entry that opening the lightbox pushed, so closing can go back. */
type LightboxHistoryState = { galleryLightbox?: boolean } | null

function pushedByLightbox(): boolean {
  return (window.history.state as LightboxHistoryState)?.galleryLightbox === true
}

/** `hash` empty: the page without a photo. */
function writeHash(hash: string, mode: 'push' | 'replace') {
  const url = hash || `${window.location.pathname}${window.location.search}`
  if (mode === 'push') {
    window.history.pushState({ galleryLightbox: true }, '', url)
  } else {
    window.history.replaceState({ galleryLightbox: pushedByLightbox() }, '', url)
  }
  window.dispatchEvent(new Event(HASH_WRITTEN))
}

const HASH_EVENTS = ['popstate', 'hashchange', HASH_WRITTEN]

function subscribe(onChange: () => void) {
  for (const type of HASH_EVENTS) window.addEventListener(type, onChange)
  return () => {
    for (const type of HASH_EVENTS) window.removeEventListener(type, onChange)
  }
}

/** First row on wide screens: loaded at once, the rest when they near the viewport. */
const EAGER_THUMBNAILS = 4

type GalleryPhotosProps = {
  title: string
  photos: GalleryPhoto[]
}

/**
 * Square thumbnails, 2 columns on mobile, 3 on tablets, 4 on desktop, 8px gap. Each opens
 * the lightbox on click or Enter; focus returns to the thumbnail of the last photo shown.
 */
export function GalleryPhotos({ title, photos }: GalleryPhotosProps) {
  const count = photos.length
  const index = useSyncExternalStore(
    subscribe,
    () => parsePhotoHash(window.location.hash, count),
    () => null,
  )

  const thumbnails = useRef<(HTMLAnchorElement | null)[]>([])
  const lastShown = useRef(0)
  const closing = useRef(false)

  useEffect(() => {
    if (index === null) closing.current = false
    else lastShown.current = index
  }, [index])

  const navigate = useCallback((next: number) => writeHash(photoHash(next), 'replace'), [])

  const close = useCallback(() => {
    // Escape and the close button can both fire before the history entry is gone.
    if (closing.current) return
    if (pushedByLightbox()) {
      closing.current = true
      window.history.back()
    } else {
      // Opened from a link: drop the hash without leaving the page.
      writeHash('', 'replace')
    }
  }, [])

  const returnFocus = useCallback(() => {
    thumbnails.current[lastShown.current]?.focus()
  }, [])

  function open(event: MouseEvent<HTMLAnchorElement>, photoIndex: number) {
    // Modified clicks keep their browser meaning, such as opening the photo in a new tab.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    writeHash(photoHash(photoIndex), 'push')
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, photoIndex) => (
          // No id on the item: a `#foto-3` fragment target would make the browser scroll to it
          // and take focus out of the lightbox when the page opens with that hash.
          <li key={photo.id}>
            <a
              ref={(element) => {
                thumbnails.current[photoIndex] = element
              }}
              href={photoHash(photoIndex)}
              aria-haspopup="dialog"
              onClick={(event) => open(event, photoIndex)}
              className="group relative block aspect-square overflow-hidden bg-forest"
            >
              <Image
                src={photo.url}
                alt=""
                fill
                sizes="(min-width: 1280px) 300px, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                loading={photoIndex < EAGER_THUMBNAILS ? 'eager' : 'lazy'}
                unoptimized={!isClubGalleryMedia(photo.url)}
                className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-brand motion-safe:group-hover:scale-[1.02]"
              />
              <span className="sr-only">
                {`Fotografie ${photoIndex + 1} z ${count}`}
                {photo.caption ? `: ${photo.caption}` : ''}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <Lightbox
        title={title}
        photos={photos}
        index={index}
        onNavigate={navigate}
        onClose={close}
        onClosed={returnFocus}
      />
    </>
  )
}
