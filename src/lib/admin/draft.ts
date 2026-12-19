import { isUuid } from '@/lib/admin/article-form'

/**
 * Unsaved editor drafts (audit round 1, B10). The article and gallery editors keep their form
 * values in the sessionStorage of the editor's own browser tab, so a phone that discards the
 * tab while the volunteer picks photos does not lose the text. Admin only: public pages use no
 * browser storage (CLAUDE.md Privacy). The values are the same ones the save sends: text fields,
 * choices and the files already uploaded to R2. Pure helpers here; the hook is
 * `components/admin/use-draft.ts`.
 */

export const DRAFT_PREFIX = 'nfc-admin-koncept'

export type DraftKind = 'clanek' | 'galerie'

/** Anything an editor holds: a form with the id of its post or gallery. */
type Form = { id: string }

/** sessionStorage key: per article or gallery id; a new one (no id in the database) shares one. */
export function draftKey(kind: DraftKind, id: string | null): string {
  return `${DRAFT_PREFIX}:${kind}:${id === null ? 'novy' : id.toLowerCase()}`
}

/** JSON with sorted object keys, so equal forms give the same text whatever their key order. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`).join(',')}}`
  }
  return JSON.stringify(value) ?? 'null'
}

/** The form without its id: a new post's draft keeps the id it uploaded its files under. */
const content = (form: Form) => canonicalJson({ ...form, id: '' })

/** FNV-1a, 32 bit, as 8 hex digits: enough to notice that the saved version changed. */
function hash(text: string): string {
  let value = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 0x01000193)
  }
  return (value >>> 0).toString(16).padStart(8, '0')
}

/** Fingerprint of the saved version a draft starts from. */
export function draftBase<T extends Form>(saved: T): string {
  return hash(content(saved))
}

type StoredDraft = { version: 1; savedAt: string; base: string; values: unknown }

/** What the editor writes: its values, when, and which saved version they were based on. */
export function serializeDraft<T extends Form>(values: T, saved: T, now: Date): string {
  const draft: StoredDraft = {
    version: 1,
    savedAt: now.toISOString(),
    base: draftBase(saved),
    values,
  }
  return JSON.stringify(draft)
}

export type LoadedDraft<T> = {
  values: T
  /** When the draft was last written. */
  savedAt: Date
  /** The post or gallery was saved in another form since the draft was written. */
  stale: boolean
}

/**
 * The stored draft worth offering on return, or null. Refused: unreadable text, a wrong shape
 * (`parse` is the editor's own payload check), a draft of another post or gallery, and one
 * that does not differ from what the page loaded. A new post's draft may carry any uuid: it
 * keeps the id its photos were uploaded under. The values come back in the key order of
 * `current`, so the editor's own comparison sees them as equal once they match again.
 */
export function readDraft<T extends Form>(
  raw: string | null,
  current: T,
  parse: (value: unknown) => T | null,
  isNew: boolean,
): LoadedDraft<T> | null {
  if (!raw) return null
  let stored: Partial<StoredDraft>
  try {
    stored = JSON.parse(raw) as Partial<StoredDraft>
  } catch {
    return null
  }
  if (!stored || typeof stored !== 'object' || stored.version !== 1) return null
  if (typeof stored.savedAt !== 'string' || typeof stored.base !== 'string') return null

  const savedAt = new Date(stored.savedAt)
  if (Number.isNaN(savedAt.getTime())) return null
  const parsed = parse(stored.values)
  if (!parsed) return null
  if (isNew ? !isUuid(parsed.id) : parsed.id.toLowerCase() !== current.id.toLowerCase()) {
    return null
  }
  if (content(parsed) === content(current)) return null

  return {
    values: { ...current, ...parsed, id: isNew ? parsed.id : current.id },
    savedAt,
    stale: stored.base !== draftBase(current),
  }
}
