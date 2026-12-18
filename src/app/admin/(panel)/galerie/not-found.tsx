import Link from 'next/link'

import { GALLERY_LIST_PATH } from '@/lib/admin/paths'

export default function GalleryNotFound() {
  return (
    <>
      <h1 className="text-display-lg text-forest">Nenalezeno</h1>
      <p className="mt-4">Galerie neexistuje, nebo byla smazána.</p>
      <Link
        href={GALLERY_LIST_PATH}
        className="mt-6 inline-block font-bold underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current"
      >
        Zpět na galerie
      </Link>
    </>
  )
}
