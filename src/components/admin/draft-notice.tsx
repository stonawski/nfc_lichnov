'use client'

import { useEffect, useRef } from 'react'

import { linkClass } from '@/components/admin/form'
import { Button } from '@/components/ui/button'
import { Notice } from '@/components/ui/notice'
import type { DraftKind, LoadedDraft } from '@/lib/admin/draft'
import { formatTime } from '@/lib/kickoff'

/** "19. 12." in Prague time. */
const dayFormat = new Intl.DateTimeFormat('cs-CZ', {
  day: 'numeric',
  month: 'numeric',
  timeZone: 'Europe/Prague',
})

const STALE_TEXT: Record<DraftKind, string> = {
  clanek: 'Článek se mezitím uložil v jiné podobě, třeba z jiného zařízení.',
  galerie: 'Galerie se mezitím uložila v jiné podobě, třeba z jiného zařízení.',
}

type DraftNoticeProps = {
  kind: DraftKind
  draft: LoadedDraft<unknown>
  onRestore: () => void
  onDiscard: () => void
}

/**
 * The offer to bring back what an earlier visit left unsaved in this tab (audit round 1, B10;
 * DESIGN.md 7 Admin): an info notice under the H1 with „Obnovit neuložený text" and „Zahodit".
 * A draft written before someone saved the post differently says so. It takes focus when it
 * appears: a reloaded or restored tab comes back scrolled down, where the offer is out of view.
 */
export function DraftNotice({ kind, draft, onRestore, onDiscard }: DraftNoticeProps) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus()
  }, [])

  return (
    <div ref={ref} tabIndex={-1} className="mt-6 rounded-lg">
      <Notice tone="info">
        <p className="max-w-[70ch] font-bold text-brand-900">
          Našli jsme neuložené změny z {dayFormat.format(draft.savedAt)} v{' '}
          {formatTime(draft.savedAt)}.
        </p>
        <p className="mt-1 max-w-[70ch]">
          Stránka se nejspíš zavřela dřív, než jste uložili, třeba při výběru fotek v telefonu.
          Obnovení vrátí vyplněná pole i fotky, které se stihly nahrát.
        </p>
        {draft.stale && (
          <p className="mt-1 max-w-[70ch]">
            <span className="font-bold">Pozor: </span>
            {STALE_TEXT[kind]} Když změny obnovíte a uložíte, novější verzi přepíšou.
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Button size="sm" onClick={onRestore}>
            Obnovit neuložený text
          </Button>
          <button type="button" onClick={onDiscard} className={linkClass}>
            Zahodit
          </button>
        </div>
      </Notice>
    </div>
  )
}
