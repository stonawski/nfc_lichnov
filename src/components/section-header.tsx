import { ButtonLink } from '@/components/button'

type SectionHeaderProps = {
  /** Id of the heading, for the section's aria-labelledby. */
  id: string
  title: string
  /** Optional link on the right, such as „Celý rozpis ›". */
  link?: { href: string; label: string }
}

/** Home page section heading (display-lg, sentence case) with an optional link on the right. */
export function SectionHeader({ id, title, link }: SectionHeaderProps) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
      <h2 id={id} className="text-display-lg text-forest">
        {title}
      </h2>
      {link && (
        <ButtonLink href={link.href} variant="link" chevron>
          {link.label}
        </ButtonLink>
      )}
    </div>
  )
}
