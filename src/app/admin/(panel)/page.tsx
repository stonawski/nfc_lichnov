import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Notice } from '@/components/admin/form'
import { ButtonLink } from '@/components/ui/button'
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

/** A number tile (DESIGN.md v2, 7, Klubové stránky, StatCard): card, sand-200 line, radius xl. */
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
    <div className="flex flex-col rounded-lg border border-sand-200 bg-card p-5 sm:rounded-xl md:p-6">
      <dt className="type-eyebrow text-ink-500">{label}</dt>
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
  const figure = 'type-figure text-brand-900'

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="type-h2 text-brand-900">Přehled</h1>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={NEW_GALLERY_PATH} variant="light">
            Nová galerie
          </ButtonLink>
          <ButtonLink href={NEW_ARTICLE_PATH} iconEnd={ArrowRight}>
            Nový článek
          </ButtonLink>
        </div>
      </div>

      {firstParam(params.heslo) === 'zmeneno' && (
        <Notice tone="success" className="mt-6">
          Heslo je změněné.
        </Notice>
      )}

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        <Stat
          label="Publikované články"
          footer={
            <ButtonLink href={NEWS_LIST_PATH} variant="link" size="sm" className="mt-auto">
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
            <ButtonLink href={GALLERY_LIST_PATH} variant="link" size="sm" className="mt-auto">
              Všechny galerie
            </ButtonLink>
          }
        >
          <span className={figure}>{galleries.published}</span>
          {galleries.hidden > 0 && (
            <span className="type-small text-ink-500">
              a {galleries.hidden} {pluralForm(galleries.hidden, HIDDEN)}
            </span>
          )}
        </Stat>
        <Stat label="Zápasy čekající na zápis">
          <span className={figure}>{awaiting}</span>
          <span className="mt-auto type-small text-ink-500">
            Výkop byl před víc než 24 hodinami a FAČR zatím nemá uzavřený zápis s výsledkem.
          </span>
        </Stat>
        <Stat label="Poslední synchronizace FAČR">
          <span className="type-h3 text-brand-900 tabular-nums">
            {sync.lastSyncedAt ? formatDateTime(new Date(sync.lastSyncedAt)) : 'Zatím neproběhla'}
          </span>
          {sync.stale && (
            <span className="inline-flex items-center rounded-full bg-error-bg px-3 py-1 type-eyebrow text-error ring-1 ring-error-line ring-inset">
              Synchronizace neběžela přes 48 hodin
            </span>
          )}
          <span className="mt-auto type-small text-ink-500">
            Zápasy, výsledky a tabulky se z FAČR stahují jednou denně.
          </span>
        </Stat>
      </dl>
    </>
  )
}
