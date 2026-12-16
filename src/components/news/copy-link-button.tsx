'use client'

import { useEffect, useState } from 'react'

import { Button } from '@/components/button'

/** How long „Zkopírováno" stays before the label returns. */
const CONFIRMATION_MS = 2500

/** Older browsers and insecure origins have no async clipboard. */
function copyWithSelection(text: string): boolean {
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.append(field)
  field.select()
  try {
    return document.execCommand('copy')
  } finally {
    field.remove()
  }
}

/** „Kopírovat odkaz": copies `url` and confirms with „Zkopírováno" (also announced). */
export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), CONFIRMATION_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      setCopied(copyWithSelection(url))
    }
  }

  return (
    <>
      <Button variant="link" onClick={copy}>
        {copied ? 'Zkopírováno' : 'Kopírovat odkaz'}
      </Button>
      <span role="status" className="sr-only">
        {copied ? 'Odkaz je zkopírovaný.' : ''}
      </span>
    </>
  )
}
