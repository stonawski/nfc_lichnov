import { Container } from '@/components/container'
import { PageHeader } from '@/components/page-header'

type PlaceholderPageProps = {
  title: string
  eyebrow?: string
}

/** Skeleton of a page whose content is not built yet. */
export function PlaceholderPage({ title, eyebrow }: PlaceholderPageProps) {
  return (
    <>
      <PageHeader title={title} eyebrow={eyebrow} />
      <Container className="pb-16 md:pb-24">
        <p>Stránku připravujeme.</p>
      </Container>
    </>
  )
}
