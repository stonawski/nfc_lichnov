'use client'

import { RotateCw } from 'lucide-react'
import { useEffect } from 'react'

import { Button } from '@/components/ui/button'

/** A failed load or permission check in the admin. Nothing is shown that the check guards. */
export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div
      role="alert"
      className="rounded-lg border border-error-line bg-error-bg px-6 py-10 sm:rounded-xl"
    >
      <span aria-hidden="true" className="block h-1 w-10 rounded-full bg-error-accent" />
      <h1 className="mt-5 type-h2 text-brand-900">Něco se nepovedlo</h1>
      <p className="mt-4 max-w-[60ch]">
        Data nebo oprávnění se nepodařilo načíst. Zkuste to znovu. Pokud chyba trvá, odhlaste se a
        přihlaste znovu.
      </p>
      <Button onClick={reset} size="sm" iconStart={RotateCw} className="mt-6">
        Zkusit znovu
      </Button>
    </div>
  )
}
