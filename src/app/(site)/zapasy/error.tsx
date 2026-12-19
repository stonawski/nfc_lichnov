'use client'

import { useEffect } from 'react'

import { Container } from '@/components/ui/container'
import { ErrorState } from '@/components/ui/data-state'

/**
 * A match or the match list failed to load (DESIGN.md v2, 7, Chybový stav): the error box with
 * „Zkusit znovu", which re-fetches the segment. Header and footer stay.
 */
export default function MatchesError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <Container className="pt-12 pb-16 md:pt-16 md:pb-24">
      <h1 className="sr-only">Zápasy</h1>
      <ErrorState onRetry={retry} />
    </Container>
  )
}
