import { ArrowRight, CalendarDays, Clock3, Info, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import type { ReactNode } from 'react'

import { MatchList } from '@/components/matches/match-list'
import { ButtonLink } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState } from '@/components/ui/data-state'
import { FadeRow } from '@/components/ui/fade-row'
import {
  filterClass,
  filterScrollClass,
  filterWrapClass,
  rowWraps,
  scrollFrameClass,
} from '@/components/ui/filter'
import { TwoTone } from '@/components/ui/heading'
import { InfoTile } from '@/components/ui/info-tile'
import { SectionHeading } from '@/components/ui/section-heading'
import { StandingsTable } from '@/components/ui/standings-table'
import { club, clubEmailHref, clubPhoneHref } from '@/config/club'
import { type TrainingParts, trainingsNotice } from '@/config/trainings'
import { coachContactText, recruitmentFormHref } from '@/content/recruitment'
import { cx } from '@/lib/cx'
import type { MatchView } from '@/lib/match-view'
import type { Standings } from '@/lib/standings'

export type SectionLink = { id: string; label: string }

/**
 * Section navigation (DESIGN.md v2, 7, Týmy): only the sections on the page, as pill filters in a
 * white /90 bar with blur, radius lg; sticky under the header from 768 px. For a team with
 * league matches the last item leaves the page for its full programme.
 */
export function TeamSectionNav({
  sections,
  programme,
}: {
  sections: SectionLink[]
  /** The team's matches on /zapasy; null for a team without league matches. */
  programme: string | null
}) {
  const items = (
    <>
      {sections.map((section) => (
        <li key={section.id} className="flex">
          <a href={`#${section.id}`} className={filterClass({ selected: false })}>
            {section.label}
          </a>
        </li>
      ))}
      {programme && (
        <li className="flex">
          <Link href={programme} className={filterClass({ selected: false })}>
            Všechna utkání
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </li>
      )}
    </>
  )

  return (
    <div className="z-30 pb-4 md:sticky md:top-24">
      <Container>
        <nav
          aria-label="Sekce týmu"
          className={cx(
            scrollFrameClass,
            'rounded-lg bg-white/90 p-2 shadow-sm ring-1 ring-sand-200 backdrop-blur-xl ring-inset',
          )}
        >
          {/* Short (youth teams): wraps. Long (Muži): scrolls on phones, fades follow the row. */}
          {rowWraps(sections.length + (programme ? 1 : 0)) ? (
            <ul className={filterWrapClass}>{items}</ul>
          ) : (
            <FadeRow className={filterScrollClass}>{items}</FadeRow>
          )}
        </nav>
      </Container>
    </div>
  )
}

export type SectionTone = 'white' | 'sand'

type TeamSectionProps = {
  id: string
  tone: SectionTone
  /** The section's own heading (SectionHeading or a panel); its H2 must have `${id}-nadpis`. */
  children: ReactNode
}

/**
 * A team page section: white or sand-100 (the page alternates them), 64 / 96 px padding. From
 * 768 px the anchor leaves room for the sticky section navigation.
 */
export function TeamSection({ id, tone, children }: TeamSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-nadpis`}
      className={cx(
        'py-16 md:scroll-mt-16 md:py-24',
        tone === 'white' ? 'bg-white' : 'bg-sand-100',
      )}
    >
      <Container>{children}</Container>
    </section>
  )
}

export type Loaded<T> = { ok: true; value: T } | { ok: false }

type TeamStandingsProps = {
  id: string
  /** The table, null when FAČR has none yet, or a failed load. */
  standings: Loaded<Standings | null>
  competition: string
  season: string | null
}

/**
 * The table in the dark panel (DESIGN.md v2, 7, Tabulka soutěže): brand-900, radius 2xl, the
 * heading with the season and rank chips on the left (sticky from 1024 px), the full table on
 * a card field on the right, dense rows.
 */
export function TeamStandings({ id, standings, competition, season }: TeamStandingsProps) {
  const table = standings.ok ? standings.value : null
  const ours = table?.rows.find((row) => row.ours)

  return (
    <div className="grid grid-cols-1 gap-8 rounded-xl bg-brand-900 px-6 py-8 text-white sm:rounded-2xl sm:px-8 md:px-10 md:py-12 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,1.4fr)] lg:items-start lg:gap-10">
      <div className="lg:sticky lg:top-48">
        <p className="mb-3 type-eyebrow text-mint">Soutěž · {competition}</p>
        <h2 id={`${id}-nadpis`} className="type-h2 text-balance">
          <TwoTone title="Tabulka" accent="soutěže." onDark />
        </h2>
        <p className="mt-4 max-w-[40ch] type-body text-on-dark-muted">
          Aktuální pořadí v soutěži. Řádek Lichnova je zvýrazněný.
        </p>
        {(season || ours?.rank != null) && (
          <p className="mt-6 flex flex-wrap gap-2">
            {season && <Chip variant="dark">Sezóna {season}</Chip>}
            {ours?.rank != null && <Chip variant="rank">{ours.rank}. místo</Chip>}
          </p>
        )}
      </div>
      <div className="rounded-lg bg-card p-2 text-ink-900 sm:p-3">
        {!standings.ok ? (
          <ErrorState />
        ) : table ? (
          <StandingsTable
            standings={table}
            caption={`Tabulka, ${competition}`}
            framed={false}
            dense
          />
        ) : (
          <EmptyState title="Tabulka zatím není k dispozici">
            Zobrazí se tady, jakmile ji svaz po prvních zápasech sezóny zveřejní.
          </EmptyState>
        )}
      </div>
    </div>
  )
}

/** A short match list under its h3, without day or month headings. */
export function MatchGroup({
  id,
  title,
  matches,
  empty,
}: {
  id: string
  title: string
  matches: MatchView[]
  empty: { title: string; text: string }
}) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="mb-4 type-h3 text-brand-900 md:mb-6">
        {title}
      </h3>
      {matches.length > 0 ? (
        <MatchList matches={matches} groupBy="none" />
      ) : (
        <EmptyState title={empty.title}>{empty.text}</EmptyState>
      )}
    </section>
  )
}

/** At 320 px the address wraps after the „@" rather than inside a word. */
const [emailUser, emailDomain] = club.email.split('@')
const emailValue = (
  <>
    {emailUser}@<wbr />
    {emailDomain}
  </>
)

/**
 * Club phone and e-mail as two light buttons, for an empty staff list: until the coaches are on
 * the page, the club puts parents in touch with them.
 */
export function ClubContactActions() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <ButtonLink href={clubPhoneHref} variant="light" size="sm" iconStart={Phone}>
        <span className="sr-only">Zavolat </span>
        {club.phone}
      </ButtonLink>
      <ButtonLink href={clubEmailHref} variant="light" size="sm" iconStart={Mail}>
        Napsat e-mail
      </ButtonLink>
    </div>
  )
}

/**
 * Trainings: days, time and place (with its map) as three tiles and the remark line. Youth teams
 * add a dark panel with the club phone and e-mail (the club puts parents in touch with the coach)
 * and the link to the recruitment form.
 */
export function TeamTrainings({
  id,
  training,
  youth,
}: {
  id: string
  training: TrainingParts | null
  youth: boolean
}) {
  const remark = training && [training.remark, trainingsNotice].filter(Boolean).join(' ')
  return (
    <>
      <SectionHeading
        id={`${id}-nadpis`}
        eyebrow="Tréninky"
        title="Kdy"
        accent="trénujeme."
        lead={youth ? 'Chceš hrát s námi? Přijď se podívat na trénink.' : undefined}
      />
      <div className="mt-8 flex flex-col gap-4 lg:gap-6">
        {training ? (
          <>
            <div className="grid gap-4 md:grid-cols-3 lg:gap-6">
              <InfoTile icon={CalendarDays} label="Dny" value={training.days} />
              <InfoTile icon={Clock3} label="Čas" value={training.time} />
              <InfoTile icon={MapPin} label="Místo" value={training.place}>
                {training.mapUrl && (
                  <ButtonLink href={training.mapUrl} external variant="link" size="sm">
                    Otevřít mapu
                  </ButtonLink>
                )}
              </InfoTile>
            </div>
            {remark && (
              <p className="flex max-w-[70ch] items-start gap-3 type-body text-pretty text-ink-900">
                <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-brand-600" />
                {remark}
              </p>
            )}
          </>
        ) : (
          <EmptyState title="Rozpis tréninků chystáme">
            Časy tréninků doplníme na začátku sezóny.
          </EmptyState>
        )}
        {youth && (
          <div className="grid gap-6 rounded-lg bg-brand-900 p-6 text-white sm:rounded-xl md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-center lg:gap-10">
            <div>
              <h3 className="type-subtitle">Spojíme tě s trenérem.</h3>
              <p className="mt-2 max-w-[60ch] type-body text-on-dark-muted">{coachContactText}</p>
              <div className="mt-6">
                <ButtonLink href={recruitmentFormHref} variant="on-dark" iconEnd={ArrowRight}>
                  Přihláška na trénink
                </ButtonLink>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
              <InfoTile
                onDark
                icon={Phone}
                label="Telefon"
                value={club.phone}
                href={clubPhoneHref}
              />
              <InfoTile onDark icon={Mail} label="E-mail" value={emailValue} href={clubEmailHref} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}
