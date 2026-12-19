'use client'

import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { copyText } from '@/components/ui/copy-text'

/** How long „Zkopírováno" stays before the label returns. */
const CONFIRMATION_MS = 2500

/** „Kopírovat odkaz" as a light button: copies `url` and confirms with „Zkopírováno" (announced). */
export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), CONFIRMATION_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    setCopied(await copyText(url))
  }

  return (
    <>
      <Button variant="light" iconStart={copied ? Check : undefined} onClick={copy}>
        {copied ? 'Zkopírováno' : 'Kopírovat odkaz'}
      </Button>
      <span role="status" className="sr-only">
        {copied ? 'Odkaz je zkopírovaný.' : ''}
      </span>
    </>
  )
}
