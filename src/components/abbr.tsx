/** Abbreviated table heading, e.g. „Z" for Zápasy. The title gives the full word. */
export function Abbr({ short, title }: { short: string; title: string }) {
  return (
    <abbr title={title} className="no-underline">
      {short}
    </abbr>
  )
}
