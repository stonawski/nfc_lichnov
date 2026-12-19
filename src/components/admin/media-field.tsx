'use client'

import { ArrowDown, ArrowUp, CircleAlert } from 'lucide-react'
import Image from 'next/image'
import { useRef, useState } from 'react'

import {
  Field,
  PanelHeading,
  iconOnlyButtonClass,
  inputClass,
  smallButtonClass,
} from '@/components/admin/form'
import { UploadError, acceptFor, uploadArticleFile } from '@/components/admin/upload'
import {
  type ArticleMedia,
  IPHONE_PHOTO_HINT,
  MEDIA_MAX,
  VIDEO_UPLOAD_HINT,
  VIDEO_URL_HINT,
  isSupportedVideoUrl,
} from '@/lib/admin/article-form'
import { videoSource } from '@/lib/news-view'

type MediaFieldProps = {
  articleId: string
  items: ArticleMedia[]
  error?: string
  onChange: (items: ArticleMedia[]) => void
  /** A finished upload; the caller adds it to the list and tracks it for cleanup. */
  onUploaded: (item: ArticleMedia) => void
  onRemove: (item: ArticleMedia) => void
  onBusyChange: (busy: boolean) => void
}

type Problem = { key: string; name: string; message: string }

/** "news/<id>/<uuid>-derby.webp" shows as "derby.webp". */
function fileLabel(url: string): string {
  try {
    const name = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? '')
    return name.replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i, '')
  } catch {
    return url
  }
}

function videoLabel(url: string): string {
  const source = videoSource(url)
  if (source?.kind === 'embed') return `${source.provider}: ${url}`
  return `Video: ${fileLabel(url)}`
}

/**
 * Photos and videos under the article (`news_media`), in this order: upload (photos, MP4 and
 * WebM), video links (YouTube, Vimeo), reorder and remove. Saved with the article.
 */
export function MediaField({
  articleId,
  items,
  error,
  onChange,
  onUploaded,
  onRemove,
  onBusyChange,
}: MediaFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState<string | null>(null)
  const [problems, setProblems] = useState<Problem[]>([])
  const [videoUrl, setVideoUrl] = useState('')
  const [videoError, setVideoError] = useState<string | null>(null)

  async function upload(files: File[]) {
    const room = MEDIA_MAX - items.length
    setProblems(
      files.length > room
        ? [
            {
              key: 'limit',
              name: '',
              message: `Článek může mít nejvýše ${MEDIA_MAX} fotek a videí.`,
            },
          ]
        : [],
    )
    onBusyChange(true)
    // One after another, like the previous admin: a slow phone connection handles one PUT.
    for (const file of files.slice(0, Math.max(0, room))) {
      setUploading(file.name)
      try {
        const { url, type } = await uploadArticleFile(articleId, file, 'media')
        onUploaded({ id: crypto.randomUUID(), type, url })
      } catch (uploadError) {
        console.error(uploadError)
        const message =
          uploadError instanceof UploadError
            ? uploadError.message
            : 'Soubor se nepodařilo nahrát. Zkuste to znovu.'
        setProblems((current) => [
          ...current,
          { key: crypto.randomUUID(), name: file.name, message },
        ])
      }
    }
    setUploading(null)
    onBusyChange(false)
    if (inputRef.current) inputRef.current.value = ''
  }

  function move(index: number, by: -1 | 1) {
    const next = [...items]
    const [item] = next.splice(index, 1)
    next.splice(index + by, 0, item)
    onChange(next)
  }

  function addVideo() {
    const url = videoUrl.trim()
    if (!isSupportedVideoUrl(url)) {
      setVideoError(VIDEO_URL_HINT)
      return
    }
    if (items.length >= MEDIA_MAX) {
      setVideoError(`Článek může mít nejvýše ${MEDIA_MAX} fotek a videí.`)
      return
    }
    onChange([...items, { id: crypto.randomUUID(), type: 'video', url }])
    setVideoUrl('')
    setVideoError(null)
  }

  return (
    <section aria-labelledby="media-nadpis">
      <PanelHeading id="media-nadpis">Fotky a videa</PanelHeading>
      <p className="mt-3 max-w-[70ch] type-small text-ink-500">
        Zobrazí se pod textem článku v tomto pořadí: fotky v mřížce, videa pod nimi. Víc fotek ze
        zápasu? Založte galerii a odkaz na ni vložte do textu.
      </p>

      {items.length > 0 ? (
        <ol className="mt-4 border-t border-sand-200">
          {items.map((item, index) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-sand-200 py-3"
            >
              <span className="w-6 shrink-0 type-small text-ink-500 tabular-nums">
                {index + 1}.
              </span>
              <div className="relative flex h-14 w-20 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-brand-900">
                {item.type === 'image' ? (
                  <Image
                    src={item.url}
                    alt=""
                    fill
                    unoptimized
                    sizes="80px"
                    className="object-cover"
                  />
                ) : (
                  <span className="type-eyebrow text-white">Video</span>
                )}
              </div>
              <span className="min-w-0 flex-1 basis-40 truncate type-small" title={item.url}>
                {item.type === 'image' ? fileLabel(item.url) : videoLabel(item.url)}
              </span>
              <span className="ml-auto flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  aria-label={`Posunout položku ${index + 1} výš`}
                  className={iconOnlyButtonClass}
                >
                  <ArrowUp size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={index === items.length - 1}
                  aria-label={`Posunout položku ${index + 1} níž`}
                  className={iconOnlyButtonClass}
                >
                  <ArrowDown size={16} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item)}
                  aria-label={`Odebrat položku ${index + 1}`}
                  className={smallButtonClass}
                >
                  Odebrat
                </button>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 border-y border-sand-200 py-3 type-small text-ink-500">
          Článek zatím nemá žádné fotky ani videa.
        </p>
      )}

      <div className="mt-4">
        <button
          id="media"
          type="button"
          disabled={uploading !== null}
          onClick={() => inputRef.current?.click()}
          aria-describedby={error ? 'media-napoveda media-chyba' : 'media-napoveda'}
          className={smallButtonClass}
        >
          {uploading ? 'Nahrávám…' : 'Nahrát fotky nebo video'}
        </button>
        <div
          id="media-napoveda"
          className="mt-2 flex max-w-[70ch] flex-col gap-1 type-small text-ink-500"
        >
          <p>Fotky JPG, PNG, WebP nebo AVIF, video MP4 nebo WebM do 100 MB.</p>
          <p>{IPHONE_PHOTO_HINT}</p>
          <p>{VIDEO_UPLOAD_HINT}</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={acceptFor('media')}
          tabIndex={-1}
          aria-hidden="true"
          className="sr-only"
          onChange={(event) => {
            const files = [...(event.target.files ?? [])]
            if (files.length > 0) void upload(files)
          }}
        />
        <div aria-live="polite" className="type-small">
          {uploading && <p className="mt-2 text-ink-500">Nahrávám {uploading}…</p>}
          {problems.map((problem) => (
            <p key={problem.key} className="mt-2 font-medium text-error">
              {problem.name && `${problem.name}: `}
              {problem.message}
            </p>
          ))}
        </div>
        {error && (
          <p id="media-chyba" className="mt-2 flex items-start gap-1.5 type-small text-error">
            <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      <Field
        id="video-odkaz"
        label="Odkaz na video"
        optional
        hint="YouTube, Vimeo nebo soubor MP4 či WebM."
        error={videoError ?? undefined}
        className="mt-6"
      >
        <div className="flex gap-2">
          <input
            id="video-odkaz"
            type="url"
            inputMode="url"
            value={videoUrl}
            onChange={(event) => {
              setVideoUrl(event.target.value)
              setVideoError(null)
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                addVideo()
              }
            }}
            placeholder="https://www.youtube.com/watch?v=…"
            aria-invalid={videoError ? true : undefined}
            aria-describedby={
              videoError ? 'video-odkaz-napoveda video-odkaz-chyba' : 'video-odkaz-napoveda'
            }
            className={inputClass}
          />
          <button
            type="button"
            onClick={addVideo}
            disabled={!videoUrl.trim()}
            className={`${smallButtonClass} shrink-0`}
          >
            Přidat video
          </button>
        </div>
      </Field>
    </section>
  )
}
