import { createUploadUrl } from '@/app/admin/(panel)/clanky/actions'
import {
  HEIC_PROBLEM,
  IMAGE_TYPES,
  type MediaType,
  type UploadKind,
  VIDEO_TYPES,
  isHeicFile,
  uploadProblem,
} from '@/lib/admin/article-form'

/**
 * Browser side of the upload flow of the previous admin:
 * 1. photos are scaled to at most 2400 px and re-encoded (WebP, JPEG where the browser cannot
 *    write WebP), so originals never reach R2; MP4 and WebM videos go as they are;
 * 2. the `createUploadUrl` server action asks the `media-upload-url` Edge Function for a
 *    presigned URL with the editor's session;
 * 3. the file is PUT straight to R2 with that URL.
 * The returned public URL is then saved with the article.
 */

export class UploadError extends Error {
  /** Whether trying again can help: false for files that are unusable as they are. */
  readonly retryable: boolean

  constructor(message: string, { retryable = true }: { retryable?: boolean } = {}) {
    super(message)
    this.retryable = retryable
  }
}

const MAX_DIMENSION = 2400
const QUALITY = 0.84

function canvasBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY))
}

/** Scales a photo to at most 2400 px and re-encodes it (WebP, else JPEG). */
export async function compressForWeb(file: File): Promise<File> {
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    // Safari opens HEIC and the canvas below turns it into WebP or JPEG; other browsers end here.
    throw new UploadError(
      isHeicFile(file)
        ? HEIC_PROBLEM
        : 'Fotku se nepodařilo načíst. Použijte JPG, PNG, WebP nebo AVIF.',
      { retryable: false },
    )
  }

  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new UploadError('Prohlížeč neumí fotku připravit. Zkuste jiný prohlížeč.', {
      retryable: false,
    })
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  // Safari cannot encode WebP and silently returns PNG; JPEG is then much smaller.
  let blob = await canvasBlob(canvas, 'image/webp')
  if (blob?.type !== 'image/webp') blob = await canvasBlob(canvas, 'image/jpeg')
  // Frees the canvas memory now: Safari caps it in total, and a gallery uploads hundreds.
  canvas.width = 0
  canvas.height = 0
  if (!blob) throw new UploadError('Fotku se nepodařilo zmenšit.')

  const extension = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const baseName = file.name.replace(/\.[^.]+$/, '') || 'foto'
  return new File([blob], `${baseName}.${extension}`, { type: blob.type })
}

/** Accept attribute of the file inputs. */
export function acceptFor(kind: UploadKind): string {
  return [...IMAGE_TYPES, ...(kind === 'media' ? VIDEO_TYPES : [])].join(',')
}

export async function uploadArticleFile(
  articleId: string,
  original: File,
  kind: UploadKind,
): Promise<{ url: string; type: MediaType }> {
  const isVideo = original.type.startsWith('video/')
  if (!isVideo && !original.type.startsWith('image/') && !isHeicFile(original)) {
    throw new UploadError(uploadProblem(original, kind) ?? 'Tento soubor nejde nahrát.', {
      retryable: false,
    })
  }
  if (isVideo) {
    const problem = uploadProblem(original, kind)
    if (problem) throw new UploadError(problem, { retryable: false })
  }

  const file = isVideo ? original : await compressForWeb(original)
  const problem = uploadProblem(file, kind)
  if (problem) throw new UploadError(problem)

  const ticket = await createUploadUrl({
    articleId,
    fileName: file.name,
    contentType: file.type,
    fileSize: file.size,
    kind,
  })
  if (!ticket.ok) throw new UploadError(ticket.error)

  let response: Response
  try {
    response = await fetch(ticket.uploadUrl, {
      method: 'PUT',
      headers: { 'Content-Type': file.type },
      body: file,
    })
  } catch (error) {
    console.error('R2 upload failed', error)
    throw new UploadError(
      'Soubor se nepodařilo nahrát do úložiště. Zkontrolujte připojení a zkuste to znovu.',
    )
  }
  if (!response.ok) {
    throw new UploadError(`Úložiště soubor odmítlo (chyba ${response.status}). Zkuste to znovu.`)
  }

  return { url: ticket.publicUrl, type: isVideo ? 'video' : 'image' }
}
