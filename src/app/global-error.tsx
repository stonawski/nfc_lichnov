'use client'

import { ArrowLeft, RotateCw } from 'lucide-react'
import { useEffect } from 'react'

import { Button, ButtonLink } from '@/components/ui/button'
import { club } from '@/config/club'

import { figtree } from './fonts'
import './globals.css'

/**
 * The root layout itself failed, so header and footer are gone too: a calm page of its own on
 * sand-50 with the crest, one sentence and the two ways on (DESIGN.md v2, 7, Chybový stav).
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html lang="cs" className={`${figtree.variable} antialiased`}>
      <body className="flex min-h-svh flex-col items-center justify-center px-5 py-16">
        <title>{`Chyba | ${club.shortName}`}</title>
        <main className="w-full max-w-xl rounded-lg border border-sand-200 bg-card px-6 py-10 text-center shadow-soft sm:rounded-xl sm:px-10">
          {/* eslint-disable-next-line @next/next/no-img-element -- no image optimiser needed here */}
          <img
            src="/brand/nfc-logo.png"
            alt=""
            width={64}
            height={64}
            className="mx-auto size-16 rounded-full bg-white p-1 ring-1 ring-sand-200"
          />
          <p className="mt-6 type-eyebrow text-brand-600">Chyba</p>
          <h1 className="mt-3 type-h2 text-brand-900">Web se nepodařilo načíst.</h1>
          <p className="mx-auto mt-4 max-w-[60ch] type-body text-ink-500">
            Něco se pokazilo na naší straně. Zkuste to prosím znovu za chvíli.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="sm" iconStart={RotateCw} onClick={() => retry()}>
              Zkusit znovu
            </Button>
            <ButtonLink href="/" variant="light" size="sm" iconStart={ArrowLeft}>
              Zpět na úvod
            </ButtonLink>
          </div>
        </main>
      </body>
    </html>
  )
}
