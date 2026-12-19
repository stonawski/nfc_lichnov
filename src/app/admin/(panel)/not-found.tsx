import { ArrowLeft } from 'lucide-react'

import { ButtonLink } from '@/components/ui/button'
import { NEWS_LIST_PATH } from '@/lib/admin/paths'

export default function AdminNotFound() {
  return (
    <>
      <h1 className="type-h2 text-brand-900">Nenalezeno</h1>
      <p className="mt-4">Článek neexistuje, nebo byl smazán.</p>
      <ButtonLink href={NEWS_LIST_PATH} variant="light" iconStart={ArrowLeft} className="mt-6">
        Zpět na články
      </ButtonLink>
    </>
  )
}
