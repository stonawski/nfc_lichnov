/**
 * R2 object keys of admin uploads. Pure, unit tested.
 *
 * The `media-upload-url` Edge Function writes `<folder>/<resource id>/<uuid>-<file name>`, and
 * `media-delete` only deletes keys under `<folder>/<resource id>/` of the scope it is given.
 */

import { R2_PUBLIC_ORIGIN } from '@/config/media'

/** Scopes of the Edge Functions this admin uses, and their folders in the bucket. */
export const MEDIA_FOLDERS = {
  news: 'news',
  gallery: 'galleries',
} as const

export type MediaScope = keyof typeof MEDIA_FOLDERS

/** "https://pub-….r2.dev/galleries/<id>/" */
export function mediaPrefix(scope: MediaScope, resourceId: string): string {
  return `${R2_PUBLIC_ORIGIN}/${MEDIA_FOLDERS[scope]}/${resourceId.toLowerCase()}/`
}

/**
 * R2 object key of a file this resource uploaded (`<folder>/<resource id>/…`), or null for
 * anything else: other resources' files, other hosts, video links. Only such keys are ever
 * deleted.
 */
export function ownedObjectKey(
  url: string | null,
  scope: MediaScope,
  resourceId: string,
): string | null {
  if (!url || !url.startsWith(`${R2_PUBLIC_ORIGIN}/`)) return null
  let key: string
  try {
    key = decodeURIComponent(new URL(url).pathname.replace(/^\/+/, ''))
  } catch {
    return null
  }
  return key.startsWith(`${MEDIA_FOLDERS[scope]}/${resourceId.toLowerCase()}/`) ? key : null
}

/**
 * Files to delete from R2 after a save: what the resource owned before or uploaded in this
 * session (`previous`) and no longer references (`kept`).
 */
export function unreferencedObjectKeys(
  scope: MediaScope,
  resourceId: string,
  previous: (string | null)[],
  kept: (string | null)[],
): string[] {
  const owned = (url: string | null) => ownedObjectKey(url, scope, resourceId)
  const keep = new Set(kept.map(owned).filter(Boolean))
  const keys = previous.map(owned).filter((key): key is string => key !== null && !keep.has(key))
  return [...new Set(keys)]
}
