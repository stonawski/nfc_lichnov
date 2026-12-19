import Image from 'next/image'

import type { StaffView } from '@/lib/roster-view'

/** Photo frame of a staff card: the photo from the top, or the placeholder figure. */
function Portrait({
  photo,
  placeholder,
  sizes,
}: {
  photo: string | null
  placeholder: string
  sizes: string
}) {
  return photo ? (
    <Image src={photo} alt="" fill sizes={sizes} className="object-cover object-top" />
  ) : (
    <Image src={placeholder} alt="" fill sizes={sizes} className="object-contain object-bottom" />
  )
}

/**
 * Realizační tým (DESIGN.md v2, 7, Pás hráčů): cards with a sand-200 border, radius xl; the photo
 * 112 px wide on the left on phones, 4:4.2 on top from 640 px; role as a brand-600 eyebrow, name
 * as subtitle. The grid is centred, at most 392 px per card.
 */
export function StaffList({ staff }: { staff: StaffView[] }) {
  return (
    <ul className="flex flex-wrap justify-center gap-4 lg:gap-6">
      {staff.map((person) => (
        <li
          key={person.id}
          className="w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc((100%-3rem)/3)] lg:max-w-98"
        >
          <article className="grid h-full grid-cols-[112px_minmax(0,1fr)] overflow-hidden rounded-lg border border-sand-200 bg-card sm:block sm:rounded-xl">
            <div className="relative min-h-36 bg-white sm:aspect-[4/4.2] sm:min-h-0">
              <Portrait
                photo={person.photo}
                placeholder="/staff-placeholder.webp"
                sizes="(min-width: 1024px) 392px, (min-width: 640px) 50vw, 112px"
              />
            </div>
            <div className="flex min-w-0 flex-col justify-center p-5 sm:p-6">
              <p className="type-eyebrow text-brand-600">{person.role ?? 'Realizační tým'}</p>
              <p className="mt-2 type-subtitle text-brand-900">{person.name}</p>
            </div>
          </article>
        </li>
      ))}
    </ul>
  )
}
