import Image from 'next/image'

import { Chip } from '@/components/chip'
import { Container } from '@/components/container'
import { PhotoFallback } from '@/components/photo-fallback'
import { teamCompetitionLabel } from '@/config/competitions'
import { teamColor } from '@/config/teams'

type TeamHeaderProps = {
  slug: string
  name: string
  /** `teams.hero_image_url`, or null for the forest fallback. */
  photo: string | null
}

/**
 * Team page header: 21:9 team photo (forest fallback with the crest) under the same ink
 * gradients as the home hero, the competition as a chip and the team name in display-xl. A
 * 4px bar in the team colour on the left edge. At least 280px tall on phones, at most 600px.
 */
export function TeamHeader({ slug, name, photo }: TeamHeaderProps) {
  return (
    <header className="relative isolate flex aspect-[21/9] max-h-[600px] min-h-[280px] w-full flex-col justify-end overflow-hidden bg-forest">
      {photo ? (
        <Image
          src={photo}
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="-z-10 object-cover"
        />
      ) : (
        <PhotoFallback className="-z-10" />
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 hero-scrim" />
      <span
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1"
        style={{ backgroundColor: teamColor(slug) }}
      />
      <Container className="pt-16 pb-8 md:pb-12">
        <div className="max-w-[720px] text-paper">
          <Chip>{teamCompetitionLabel(slug)}</Chip>
          <h1 className="mt-4 text-display-xl text-balance md:mt-5">{name}</h1>
        </div>
      </Container>
    </header>
  )
}
