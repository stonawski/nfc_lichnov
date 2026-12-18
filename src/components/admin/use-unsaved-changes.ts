'use client'

import { useEffect } from 'react'

export const UNSAVED_MESSAGE = 'Máte neuložené změny. Opravdu chcete stránku opustit?'

/** Set on <html> while a form has unsaved changes, for buttons outside it (Odhlásit). */
const FLAG = 'neulozeno'

/** Whether some form on the page has unsaved changes. */
export function hasUnsavedChanges(): boolean {
  return document.documentElement.dataset[FLAG] !== undefined
}

/**
 * While `active`, warns before leaving the page: the browser's own dialog for reloads, closing
 * the tab and other sites, and a confirm for links inside the app (Next.js client navigation
 * fires no `beforeunload`). The click listener runs in the capture phase on window, before
 * the links' own handlers.
 */
export function useUnsavedChanges(active: boolean) {
  useEffect(() => {
    if (!active) return

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      // Older browsers need returnValue set to show the dialog.
      event.returnValue = ''
    }

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as Element | null)?.closest?.('a[href]')
      if (!(anchor instanceof HTMLAnchorElement)) return
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return

      const url = new URL(anchor.href, window.location.href)
      // Other sites unload the page, which `beforeunload` covers.
      if (url.origin !== window.location.origin) return
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        return
      }
      if (!window.confirm(UNSAVED_MESSAGE)) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    document.documentElement.dataset[FLAG] = ''
    window.addEventListener('beforeunload', onBeforeUnload)
    window.addEventListener('click', onClick, true)
    return () => {
      delete document.documentElement.dataset[FLAG]
      window.removeEventListener('beforeunload', onBeforeUnload)
      window.removeEventListener('click', onClick, true)
    }
  }, [active])
}
