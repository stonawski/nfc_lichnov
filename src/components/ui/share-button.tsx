'use client'

import { Check, Share2 } from 'lucide-react'
import { useEffect, useState } from 'react'

import { Button, type ButtonVariant } from '@/components/ui/button'
import { copyText } from '@/components/ui/copy-text'

/** How long „Odkaz zkopírován" stays before the label returns. */
const CONFIRMATION_MS = 2500

type ShareButtonProps = {
  /** Absolute address of the page. */
  url: string
  title: string
  /** One line the shared message starts with, e.g. who plays whom and when. */
  text: string
  label?: string
  variant?: ButtonVariant
}

/**
 * „Sdílet" (sm, Share2): the system share sheet (Web Share API) where the browser has one,
 * otherwise it copies the link and confirms with „Odkaz zkopírován" (announced). No
 * third-party script, nothing loaded from another host.
 */
export function ShareButton({
  url,
  title,
  text,
  label = 'Sdílet',
  variant = 'light',
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), CONFIRMATION_MS)
    return () => window.clearTimeout(timer)
  }, [copied])

  async function share() {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url })
        return
      } catch (error) {
        // Closing the share sheet is a choice, not a failure; anything else falls back to copying.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    setCopied(await copyText(url))
  }

  return (
    <>
      <Button variant={variant} size="sm" iconStart={copied ? Check : Share2} onClick={share}>
        {copied ? 'Odkaz zkopírován' : label}
      </Button>
      <span role="status" className="sr-only">
        {copied ? 'Odkaz je zkopírovaný.' : ''}
      </span>
    </>
  )
}
