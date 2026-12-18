'use client'

import { RotateCw } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'

import { Button } from '@/components/ui/button'

type RetryButtonProps = {
  /** An error boundary's `reset`. Without it the button refreshes the page's server data. */
  onRetry?: () => void
}

/** „Zkusit znovu" in an error state: dark, small. */
export function RetryButton({ onRetry }: RetryButtonProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <Button
      size="sm"
      iconStart={RotateCw}
      disabled={pending}
      onClick={() => startTransition(() => (onRetry ? onRetry() : router.refresh()))}
    >
      Zkusit znovu
    </Button>
  )
}
