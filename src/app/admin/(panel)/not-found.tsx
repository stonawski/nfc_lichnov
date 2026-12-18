import Link from 'next/link'

import { NEWS_LIST_PATH } from '@/lib/admin/paths'

export default function AdminNotFound() {
  return (
    <>
      <h1 className="text-display-lg text-forest">Nenalezeno</h1>
      <p className="mt-4">Článek neexistuje, nebo byl smazán.</p>
      <Link
        href={NEWS_LIST_PATH}
        className="mt-6 inline-block font-bold underline decoration-club-green decoration-2 underline-offset-4 hover:decoration-current"
      >
        Zpět na články
      </Link>
    </>
  )
}
