import { ChevronDown } from 'lucide-react'
import Link from 'next/link'

import { personRowLinkClass, PersonRows } from '@/components/club/person-rows'
import type { Inline, LegalBlock, LegalSection } from '@/content/legal'
import { cx } from '@/lib/cx'

/** Inline link in running text: brand-600 with a 2 px brand-500 underline (DESIGN.md v2, 7). */
const inlineLinkClass =
  'font-semibold text-brand-600 underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-900 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out'

/** `standalone`: the parts are a fact row's whole value, not a sentence (44 px link targets). */
function InlineParts({
  parts,
  standalone = false,
}: {
  parts: readonly Inline[]
  standalone?: boolean
}) {
  const linkClass = cx(inlineLinkClass, standalone && personRowLinkClass)
  return parts.map((part, index) => {
    if (typeof part === 'string') return part
    const key = `${index}-${part.href}`
    if (part.external) {
      return (
        <a
          key={key}
          href={part.href}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {part.label}
          <span className="sr-only"> (otevře se v novém okně)</span>
        </a>
      )
    }
    // mailto: and tel: are plain anchors; pages go through next/link.
    if (/^[a-z]+:/.test(part.href)) {
      return (
        <a key={key} href={part.href} className={cx(linkClass, 'tabular-nums')}>
          {part.label}
        </a>
      )
    }
    return (
      <Link key={key} href={part.href} className={linkClass}>
        {part.label}
      </Link>
    )
  })
}

function Block({ block }: { block: LegalBlock }) {
  switch (block.kind) {
    case 'text':
      return (
        <p>
          <InlineParts parts={block.parts} />
        </p>
      )
    case 'list':
      return (
        <ul className="list-disc space-y-2 pl-6 marker:text-brand-500">
          {block.items.map((item, index) => (
            <li key={index} className="pl-1">
              <InlineParts parts={item} />
            </li>
          ))}
        </ul>
      )
    case 'facts':
      return (
        <PersonRows
          className="rounded-lg border border-sand-200 bg-card p-5 sm:rounded-xl sm:p-6"
          rows={block.rows.map((row) => ({
            role: row.term,
            value: <InlineParts parts={[row.value]} standalone />,
          }))}
        />
      )
  }
}

/**
 * The sections of a document page (privacy): each an H2 in the H3 look (24 px; ten H2s in the
 * section look would outweigh the text), body text ink-900 in a 70ch column, a sand-200 line
 * between sections. Anchors land under the sticky header through the global scroll-padding-top.
 */
export function LegalSections({ sections }: { sections: readonly LegalSection[] }) {
  return (
    <div className="max-w-[70ch]">
      {sections.map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-nadpis`}
          className="border-t border-sand-200 pt-10 pb-10 first:border-t-0 first:pt-0 last:pb-0"
        >
          <h2 id={`${section.id}-nadpis`} className="type-h3 text-balance text-brand-900">
            {section.title}
          </h2>
          <div className="mt-5 space-y-4 type-body text-ink-900">
            {section.blocks.map((block, index) => (
              <Block key={index} block={block} />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

const tocLinkClass =
  '-ml-px flex min-h-11 items-center border-l-2 border-transparent py-2 pl-4 text-[16px] leading-snug font-semibold text-ink-900 hover:border-brand-500 hover:text-brand-600 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out'

function TocList({ sections }: { sections: readonly LegalSection[] }) {
  return (
    <ol className="border-l border-sand-200">
      {sections.map((section) => (
        <li key={section.id}>
          <a href={`#${section.id}`} className={tocLinkClass}>
            {section.title}
          </a>
        </li>
      ))}
    </ol>
  )
}

/**
 * Contents of a document page. From 1024 px a sticky column beside the text; below it a closed
 * card that opens on tap, so the text starts right under it.
 */
export function LegalContents({ sections }: { sections: readonly LegalSection[] }) {
  return (
    <>
      <details className="group rounded-lg border border-sand-200 bg-card sm:rounded-xl lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-5 py-3 sm:rounded-xl sm:px-6 [&::-webkit-details-marker]:hidden">
          <span className="type-eyebrow text-brand-600">Obsah stránky</span>
          <ChevronDown
            size={20}
            aria-hidden="true"
            className="shrink-0 text-ink-500 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
          />
        </summary>
        <nav aria-label="Obsah stránky" className="px-5 pb-5 sm:px-6 sm:pb-6">
          <TocList sections={sections} />
        </nav>
      </details>

      <nav
        aria-labelledby="obsah-stranky"
        className="hidden lg:sticky lg:top-28 lg:block lg:self-start"
      >
        <p id="obsah-stranky" className="mb-4 type-eyebrow text-brand-600">
          Obsah stránky
        </p>
        <TocList sections={sections} />
      </nav>
    </>
  )
}
