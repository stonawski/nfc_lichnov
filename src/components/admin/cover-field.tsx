'use client'

import { CircleAlert } from 'lucide-react'
import Image from 'next/image'
import { useRef, useState } from 'react'

import { PanelHeading, smallButtonClass } from '@/components/admin/form'
import { UploadError, acceptFor, uploadArticleFile } from '@/components/admin/upload'
import { NewsPhoto } from '@/components/news/news-photo'

type CoverFieldProps = {
  articleId: string
  value: string | null
  error?: string
  /** A finished upload, to put into the form (the caller tracks it for cleanup). */
  onUploaded: (url: string) => void
  onRemove: () => void
  /** Counts uploads in flight, so the form waits for them before saving. */
  onBusyChange: (busy: boolean) => void
}

/**
 * Cover photo: preview, upload, replace, remove. The public cards crop it (16:10 in the news
 * grid, full width in the article hero), so the preview only shows what was uploaded.
 */
export function CoverField({
  articleId,
  value,
  error,
  onUploaded,
  onRemove,
  onBusyChange,
}: CoverFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string | null>(null)

  async function upload(file: File) {
    setBusy(true)
    onBusyChange(true)
    setProblem(null)
    try {
      const { url } = await uploadArticleFile(articleId, file, 'cover')
      onUploaded(url)
    } catch (uploadError) {
      console.error(uploadError)
      setProblem(
        uploadError instanceof UploadError
          ? uploadError.message
          : 'Fotku se nepodařilo nahrát. Zkuste to znovu.',
      )
    } finally {
      setBusy(false)
      onBusyChange(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const message = problem ?? error

  return (
    <section aria-labelledby="titulni-fotka-nadpis">
      <PanelHeading id="titulni-fotka-nadpis">Titulní fotka</PanelHeading>
      <div className="relative mt-4 aspect-video overflow-hidden rounded-md bg-brand-900">
        {value ? (
          <Image
            src={value}
            alt="Náhled titulní fotky"
            fill
            unoptimized
            sizes="320px"
            className="object-cover"
          />
        ) : (
          <NewsPhoto src={null} sizes="320px" />
        )}
      </div>
      <p className="mt-2 type-small text-ink-500">
        {value
          ? 'Na webu se okraje mohou oříznout, střed fotky zůstane vidět.'
          : 'Bez fotky web ukáže fotku hřiště v Lichnově.'}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          id="titulni-fotka"
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          aria-describedby={message ? 'titulni-fotka-chyba' : undefined}
          className={smallButtonClass}
        >
          {busy ? 'Nahrávám…' : value ? 'Nahradit fotku' : 'Nahrát fotku'}
        </button>
        {value && !busy && (
          <button type="button" onClick={onRemove} className={smallButtonClass}>
            Odebrat
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={acceptFor('cover')}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void upload(file)
        }}
      />
      {message && (
        <p
          id="titulni-fotka-chyba"
          role="alert"
          className="mt-2 flex items-start gap-1.5 type-small text-error"
        >
          <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{message}</span>
        </p>
      )}
    </section>
  )
}
