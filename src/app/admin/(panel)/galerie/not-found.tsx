import { ArrowLeft } from 'lucide-react'

import { ButtonLink } from '@/components/ui/button'
import { GALLERY_LIST_PATH } from '@/lib/admin/paths'

export default function GalleryNotFound() {
  return (
    <>
      <h1 className="type-h2 text-brand-900">Nenalezeno</h1>
      <p className="mt-4">Galerie neexistuje, nebo byla smazána.</p>
      <ButtonLink href={GALLERY_LIST_PATH} variant="light" iconStart={ArrowLeft} className="mt-6">
        Zpět na galerie
      </ButtonLink>
    </>
  )
}
