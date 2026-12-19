import { createGalleryUploadUrl } from '@/app/admin/(panel)/galerie/actions'
import { UploadError, compressForWeb } from '@/components/admin/upload'
import { isPhotoCandidate, photoUploadProblem } from '@/lib/admin/gallery-form'
import type { JobFailure } from '@/lib/admin/upload-queue'

/**
 * One gallery photo, the same flow as the article editor (src/components/admin/upload.ts):
 * scaled to 2400 px and re-encoded in the browser, a presigned URL from `media-upload-url`
 * (scope "gallery") through a server action, then a PUT straight to R2. The PUT goes through
 * XMLHttpRequest, the only browser API that reports upload progress.
 */

/** Share of the progress bar for preparing the file; the PUT fills the rest. */
const PREPARED = 0.05
const PUT_TIMEOUT_MS = 120_000

let compressing: Promise<unknown> = Promise.resolve()

/**
 * Compresses one photo at a time even while three upload: decoding a phone photo takes tens
 * of megabytes, and phones run out of memory with several at once.
 */
function compressOneAtATime(file: File): Promise<File> {
  const task = compressing.then(
    () => compressForWeb(file),
    () => compressForWeb(file),
  )
  compressing = task.catch(() => undefined)
  return task
}

function putWithProgress(
  url: string,
  file: File,
  onProgress: (fraction: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('PUT', url)
    request.setRequestHeader('Content-Type', file.type)
    request.timeout = PUT_TIMEOUT_MS
    request.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && event.total > 0) onProgress(event.loaded / event.total)
    })
    request.addEventListener('load', () => {
      if (request.status >= 200 && request.status < 300) resolve()
      else {
        reject(
          new UploadError(`Úložiště fotku odmítlo (chyba ${request.status}). Zkuste to znovu.`),
        )
      }
    })
    const failed = () =>
      reject(
        new UploadError(
          'Fotku se nepodařilo nahrát do úložiště. Zkontrolujte připojení a zkuste to znovu.',
        ),
      )
    request.addEventListener('error', failed)
    request.addEventListener('timeout', failed)
    request.addEventListener('abort', failed)
    request.send(file)
  })
}

/** Uploads one photo of the gallery and gives its public URL. */
export async function uploadGalleryPhoto(
  galleryId: string,
  original: File,
  onProgress: (fraction: number) => void,
): Promise<string> {
  if (!isPhotoCandidate(original)) {
    throw new UploadError(photoUploadProblem(original) ?? 'Tento soubor nejde nahrát.', {
      retryable: false,
    })
  }

  const file = await compressOneAtATime(original)
  const problem = photoUploadProblem(file)
  if (problem) throw new UploadError(problem, { retryable: false })
  onProgress(PREPARED)

  const ticket = await createGalleryUploadUrl({
    galleryId,
    fileName: file.name,
    contentType: file.type,
    fileSize: file.size,
  })
  if (!ticket.ok) throw new UploadError(ticket.error)

  await putWithProgress(ticket.uploadUrl, file, (fraction) =>
    onProgress(PREPARED + (1 - PREPARED) * fraction),
  )
  return ticket.publicUrl
}

/** Message and retry advice for a failed photo. */
export function describeUploadError(error: unknown): JobFailure {
  if (error instanceof UploadError) return { message: error.message, retryable: error.retryable }
  console.error(error)
  return { message: 'Fotku se nepodařilo nahrát. Zkuste to znovu.', retryable: true }
}
