import { Container } from '@/components/container'

type PageHeaderProps = {
  title: string
  /** 13px uppercase label above the title. */
  eyebrow?: string
  /** Intro paragraph in body-lg. */
  lead?: string
}

/** Page title block: padding 40/24 on mobile, 64/40 from 768px. */
export function PageHeader({ title, eyebrow, lead }: PageHeaderProps) {
  return (
    <Container as="header" className="pt-10 pb-6 md:pt-16 md:pb-10">
      {eyebrow && <p className="mb-4 text-eyebrow text-green-deep">{eyebrow}</p>}
      <h1 className="text-display-lg text-forest">{title}</h1>
      {lead && <p className="mt-4 max-w-[60ch] text-body-lg">{lead}</p>}
    </Container>
  )
}
