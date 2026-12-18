import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Notice } from '@/components/admin/form'
import { ButtonLink } from '@/components/button'
import { getGalleryCounts } from '@/lib/admin/galleries'
import { requireEditor } from '@/lib/admin/guard'
import { countAwaitingReport } from '@/lib/admin/matches'
import { getArticleCounts, getSyncStatus } from '@/lib/admin/news'
import {
  ADMIN_HOME,
  GALLERY_LIST_PATH,
  NEW_ARTICLE_PATH,
  NEW_GALLERY_PATH,
  NEWS_LIST_PATH,
} from '@/lib/admin/paths'
import { formatDateTime } from '@/lib/kickoff'
import { firstParam } from '@/lib/news-view'
import { type PluralForms, pluralForm } from '@/lib/plural'

export const metadata: Metadata = { title: 'Přehled' }

const HIDDEN: PluralForms = ['skrytá', 'skryté', 'skrytých']

function Stat({
  label,
  children,
  footer,
}: {
  label: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="flex flex-col bg-paper-2 p-5 md:p-6">
      <dt className="text-eyebrow text-ink/80">{label}</dt>
      <dd className="mt-3 flex flex-1 flex-col items-start gap-3">
        {children}
        {footer}
      </dd>
    </div>
  )
}

export default async function DashboardPage({ searchParams }: PageProps<'/admin'>) {
  const { supabase } = await requireEditor(ADMIN_HOME)
  const [counts, galleries, awaiting, sync, params] = await Promise.all([
    getArticleCounts(supabase),
    getGalleryCounts(supabase),
    countAwaitingReport(supabase),
    getSyncStatus(supabase),
    searchParams,
  ])
  const figure = 'text-[44px] leading-none font-black tabular-nums tracking-[-0.02em] text-forest'

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-display-lg text-forest">Přehled</h1>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={NEW_GALLERY_PATH} variant="outline">
            Nová galerie
          </ButtonLink>
          <ButtonLink href={NEW_ARTICLE_PATH} chevron>
            Nový článek
          </ButtonLink>
        </div>
      </div>

      {firstParam(params.heslo) === 'zmeneno' && (
        <Notice tone="success" className="mt-6">
          Heslo je změněné.
        </Notice>
      )}

      <dl className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat
          label="Publikované články"
          footer={
            <ButtonLink href={NEWS_LIST_PATH} variant="link" className="mt-auto">
              Všechny články
            </ButtonLink>
          }
        >
          <span className={figure}>{counts.published}</span>
        </Stat>
        <Stat label="Koncepty">
          <span className={figure}>{counts.drafts}</span>
        </Stat>
        <Stat
          label="Galerie na webu"
          footer={
            <ButtonLink href={GALLERY_LIST_PATH} variant="link" className="mt-auto">
              Všechny galerie
            </ButtonLink>
          }
        >
          <span className={figure}>{galleries.published}</span>
          {galleries.hidden > 0 && (
            <span className="text-small text-ink/70">
              a {galleries.hidden} {pluralForm(galleries.hidden, HIDDEN)}
            </span>
          )}
        </Stat>
        <Stat label="Zápasy čekající na zápis">
          <span className={figure}>{awaiting}</span>
          <span className="mt-auto text-small text-ink/70">
            Výkop byl před víc než 24 hodinami a FAČR zatím nemá uzavřený zápis s výsledkem.
          </span>
        </Stat>
        <Stat label="Poslední synchronizace FAČR">
          <span className="text-display-md text-forest">
            {sync.lastSyncedAt ? formatDateTime(new Date(sync.lastSyncedAt)) : 'Zatím neproběhla'}
          </span>
          {sync.stale && (
            <span className="inline-flex items-center border border-error px-[11px] py-[5px] text-eyebrow text-error">
              Synchronizace neběžela přes 48 hodin
            </span>
          )}
          <span className="mt-auto text-small text-ink/70">
            Zápasy, výsledky a tabulky se z FAČR stahují jednou denně.
          </span>
        </Stat>
      </dl>
    </>
  )
}
