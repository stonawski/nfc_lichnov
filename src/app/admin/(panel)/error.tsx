'use client'

import { useEffect } from 'react'

import { Button } from '@/components/button'

/** A failed load or permission check in the admin. Nothing is shown that the check guards. */
export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div role="alert">
      <h1 className="text-display-lg text-forest">Něco se nepovedlo</h1>
      <p className="mt-4 max-w-[60ch]">
        Data nebo oprávnění se nepodařilo načíst. Zkuste to znovu. Pokud chyba trvá, odhlaste se a
        přihlaste znovu.
      </p>
      <Button onClick={reset} className="mt-6">
        Zkusit znovu
      </Button>
    </div>
  )
}
