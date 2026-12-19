import { Container } from '@/components/ui/container'

/**
 * While a team page loads: the shape of the team hero (crest tile, title, facts) and the match
 * strip, instead of the /tymy list skeleton.
 */
export default function TeamLoading() {
  return (
    <div aria-busy="true" className="-mt-21 sm:-mt-22">
      <span className="sr-only">Načítám…</span>
      <Container className="pt-33 pb-16 sm:pt-34 md:pt-42 md:pb-24">
        <div aria-hidden="true" className="flex items-center gap-4">
          <div className="size-20 skeleton rounded-lg sm:size-24" />
          <div className="h-8 w-40 skeleton rounded-full" />
        </div>
        <div aria-hidden="true" className="mt-10 h-24 max-w-xl skeleton rounded-lg md:mt-14" />
        <div aria-hidden="true" className="mt-8 h-16 max-w-md skeleton rounded-lg" />
        <div aria-hidden="true" className="mt-12 grid gap-4 lg:grid-cols-2">
          <div className="h-20 skeleton rounded-lg" />
          <div className="h-20 skeleton rounded-lg" />
        </div>
      </Container>
    </div>
  )
}
