import { ArrowRight } from 'lucide-react'
import type { Metadata } from 'next'

import { Notice } from '@/components/admin/form'
import { GalleryTable } from '@/components/admin/gallery-table'
import { ButtonLink } from '@/components/ui/button'
import { listGalleries } from '@/lib/admin/galleries'
import { requireEditor } from '@/lib/admin/guard'
import { GALLERY_LIST_PATH, NEW_GALLERY_PATH } from '@/lib/admin/paths'
import { firstParam } from '@/lib/news-view'

export const metadata: Metadata = { title: 'Galerie' }

export default async function GalleriesPage({ searchParams }: PageProps<'/admin/galerie'>) {
  const { supabase } = await requireEditor(GALLERY_LIST_PATH)
  const [galleries, params] = await Promise.all([listGalleries(supabase), searchParams])

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="type-h2 text-brand-900">Galerie</h1>
        <ButtonLink href={NEW_GALLERY_PATH} iconEnd={ArrowRight}>
          Nová galerie
        </ButtonLink>
      </div>
      {firstParam(params.smazano) && (
        <Notice tone="success" className="mt-6">
          Galerie je smazaná.
        </Notice>
      )}
      <GalleryTable galleries={galleries} />
    </>
  )
}
