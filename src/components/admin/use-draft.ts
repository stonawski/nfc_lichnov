'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { type LoadedDraft, readDraft, serializeDraft } from '@/lib/admin/draft'

/** Waits this long after the last change before writing (typing stays smooth). */
const WRITE_DELAY_MS = 300

/** sessionStorage, or null where the browser refuses it (blocked storage, private modes). */
function storage(): Storage | null {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

function writeItem(key: string, value: string) {
  try {
    storage()?.setItem(key, value)
  } catch {
    // Full or blocked storage: the draft is a safety net, the form works without it.
  }
}

function removeItem(key: string) {
  try {
    storage()?.removeItem(key)
  } catch {
    // As above.
  }
}

type DraftOptions<T extends { id: string }> = {
  /** From `draftKey`; fixed for the life of the editor. */
  storageKey: string
  /** The form has no row in the database yet. */
  isNew: boolean
  /** What the page loaded. */
  initial: T
  values: T
  /** The last saved version. */
  baseline: T
  dirty: boolean
  /** The editor's payload check (`parseArticleInput`, `parseGalleryInput`). */
  parse: (value: unknown) => T | null
}

/**
 * Keeps the editor's unsaved values in this tab's sessionStorage (audit round 1, B10) and
 * offers the draft an earlier visit left behind. Written 300 ms after the last change and at
 * once when the page is hidden (a phone may discard a hidden tab), removed as soon as the form
 * matches the saved version again (after a successful save). While the offer is open nothing is
 * written, so the old draft stays until the editor restores or discards it.
 */
export function useDraft<T extends { id: string }>({
  storageKey,
  isNew,
  initial,
  values,
  baseline,
  dirty,
  parse,
}: DraftOptions<T>) {
  const [pending, setPending] = useState<LoadedDraft<T> | null>(null)
  /** An offer is open; a ref, so the write effect below sees it in the same commit. */
  const holding = useRef(false)
  const latest = useRef({ values, baseline, dirty })
  /** What the page loaded. A save refreshes the page's props; the offer is only for arrival. */
  const arrival = useRef({ initial, parse, isNew })

  // Declared before the write effect: on the first commit it runs first and holds the draft.
  useEffect(() => {
    const { initial: loaded, parse: check, isNew: fresh } = arrival.current
    const draft = readDraft(storage()?.getItem(storageKey) ?? null, loaded, check, fresh)
    if (draft) {
      holding.current = true
      setPending(draft)
    } else {
      removeItem(storageKey)
    }
  }, [storageKey])

  useEffect(() => {
    latest.current = { values, baseline, dirty }
    if (holding.current) return
    if (!dirty) {
      removeItem(storageKey)
      return
    }
    const timer = window.setTimeout(
      () => writeItem(storageKey, serializeDraft(values, baseline, new Date())),
      WRITE_DELAY_MS,
    )
    return () => window.clearTimeout(timer)
  }, [storageKey, values, baseline, dirty, pending])

  // A hidden page may never come back: write the latest values right away.
  useEffect(() => {
    const flush = () => {
      if (holding.current || !latest.current.dirty) return
      const { values: current, baseline: saved } = latest.current
      writeItem(storageKey, serializeDraft(current, saved, new Date()))
    }
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', flush)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', flush)
    }
  }, [storageKey])

  /** Closes the offer and hands back the draft's values for the form. */
  const restore = useCallback((): T | null => {
    holding.current = false
    const values = pending?.values ?? null
    setPending(null)
    return values
  }, [pending])

  /** Closes the offer and forgets the draft. */
  const discard = useCallback(() => {
    holding.current = false
    removeItem(storageKey)
    setPending(null)
  }, [storageKey])

  return { pending, restore, discard }
}
