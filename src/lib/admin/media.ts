import 'server-only'

import { FunctionsHttpError } from '@supabase/supabase-js'

import type { AuthClient } from '@/lib/admin/guard'
import { type MediaScope, mediaPrefix } from '@/lib/admin/media-keys'

/**
 * Daniel's R2 Edge Functions (supabase/functions), called with the editor's session: the
 * client sends the user's access token, and each function checks `can_edit_content()` itself.
 *
 * - `media-upload-url`: POST { scope, resourceId, fileName, contentType, fileSize } gives
 *   { uploadUrl, objectKey, publicUrl, expiresIn: 300 }. The browser then PUTs the file to
 *   `uploadUrl` with the same Content-Type. Images: JPEG, PNG, WebP, AVIF up to 12 MB; scope
 *   "news" also takes MP4 and WebM up to 100 MB. Keys: `<folder>/<resource id>/<uuid>-<name>`
 *   with the folders of `MEDIA_FOLDERS` (scope "news": `news/`, scope "gallery": `galleries/`).
 *   It does not look the resource up, so a new post or gallery can upload before its first save.
 * - `media-delete`: POST { scope, resourceId, objectKeys } gives { ok: true, deleted }. Keys
 *   must start with `<folder>/<resource id>/`, at most 1000 per call.
 */

export type UploadTicket = { uploadUrl: string; publicUrl: string }

/** HTTP status of a failed function call, or null when it never got an answer. */
function statusOf(error: unknown): number | null {
  return error instanceof FunctionsHttpError && error.context instanceof Response
    ? error.context.status
    : null
}

export class MediaError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message)
  }
}

export async function signUpload(
  supabase: AuthClient,
  file: {
    scope: MediaScope
    resourceId: string
    fileName: string
    contentType: string
    fileSize: number
  },
): Promise<UploadTicket> {
  const { data, error } = await supabase.functions.invoke<{
    uploadUrl?: unknown
    publicUrl?: unknown
  }>('media-upload-url', {
    body: {
      scope: file.scope,
      resourceId: file.resourceId,
      fileName: file.fileName,
      contentType: file.contentType,
      fileSize: file.fileSize,
    },
  })

  if (error) throw new MediaError(`media-upload-url failed: ${error.message}`, statusOf(error))
  const { uploadUrl, publicUrl } = data ?? {}
  if (
    typeof uploadUrl !== 'string' ||
    !uploadUrl.startsWith('https://') ||
    typeof publicUrl !== 'string' ||
    !publicUrl.startsWith(mediaPrefix(file.scope, file.resourceId))
  ) {
    throw new MediaError('media-upload-url returned no usable URLs', null)
  }
  return { uploadUrl, publicUrl }
}

/** Keys per `media-delete` call; the function accepts up to 1000. */
const DELETE_BATCH = 500

/**
 * Deletes objects of one resource from R2. Failures are logged, never thrown: they only leave
 * unused files behind, and the database change they follow has already succeeded.
 */
export async function deleteObjects(
  supabase: AuthClient,
  scope: MediaScope,
  resourceId: string,
  objectKeys: string[],
): Promise<void> {
  for (let start = 0; start < objectKeys.length; start += DELETE_BATCH) {
    const batch = objectKeys.slice(start, start + DELETE_BATCH)
    try {
      const { data, error } = await supabase.functions.invoke<{ ok?: boolean }>('media-delete', {
        body: { scope, resourceId, objectKeys: batch },
      })
      if (error || data?.ok !== true) {
        console.error('media-delete failed', { scope, resourceId, objectKeys: batch, error })
      }
    } catch (error) {
      console.error('media-delete failed', { scope, resourceId, objectKeys: batch, error })
    }
  }
}
