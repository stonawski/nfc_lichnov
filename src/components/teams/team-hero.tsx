import { ArrowRight, ChevronRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { Fragment } from 'react'

import {
  STATUS_LABEL,
  matchLabel,
  penaltiesText,
  resultWords,
} from '@/components/matches/match-text'
import { ResultChip } from '@/components/matches/result-chip'
import { ButtonLink } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Container } from '@/components/ui/container'
import { CrestTile } from '@/components/ui/crest'
import { PhotoBackdrop, PhotoBackdropBelow } from '@/components/ui/photo-backdrop'
import { cx } from '@/lib/cx'
import { formatShortDate, formatTime } from '@/lib/kickoff'
import { type MatchClub, type MatchView, OUR_CREST } from '@/lib/match-view'
import {
  FORM_LABEL,
  type FormEntry,
  type FormLetter,
  PENALTY_NOTE,
  formCaption,
  formEntryLabel,
} from '@/lib/team-view'

export type TeamFact = { label: string; value: string; detail?: string | null }

const FORM_KEY = Object.keys(FORM_LABEL) as FormLetter[]

/** Form circles (DESIGN.md v2, 7, Týmy): V brand-600 / white, R white / brand-900, P sand-100. */
const FORM_CLASS: Record<FormLetter, string> = {
  V: 'bg-brand-600 text-white',
  R: 'bg-white text-brand-900 ring-1 ring-sand-200 ring-inset',
  P: 'bg-sand-100 text-ink-500',
}

/**
 * Facts under the H1, under a brand-900 /12 line: eyebrow label, value 20 px / 900, detail as
 * meta. The form comes last as 32 px circles with letters, „pen." under a result decided by a
 * shoot-out (only Muži and Dorost: the page passes an empty form for everyone else).
 */
function Facts({ facts, form }: { facts: TeamFact[]; form: FormEntry[] }) {
  if (facts.length === 0 && form.length === 0) return null
  const anyPenalties = form.some((entry) => entry.penalties)
  return (
    <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-6 border-t border-brand-900/12 pt-6">
      {facts.map((fact) => (
        <div key={fact.label} className="flex min-w-28 flex-col">
          <dt className="type-eyebrow text-ink-500">{fact.label}</dt>
          <dd className="mt-2 text-[1.25rem] leading-tight font-black tracking-[-0.03em] text-brand-900 tabular-nums">
            {fact.value}
          </dd>
          {fact.detail && (
            <dd className="mt-1 type-meta text-ink-500 tabular-nums">{fact.detail}</dd>
          )}
        </div>
      ))}
      {form.length > 0 && (
        <div className="flex flex-col">
          <dt className="type-eyebrow text-ink-500">Forma</dt>
          <dd className="mt-2">
            <ol className="flex flex-wrap items-start gap-1.5">
              {form.map((entry, index) => (
                <li key={index} className="flex w-8 flex-col items-center gap-1">
                  <span
                    aria-hidden="true"
                    className={cx(
                      'inline-flex size-8 items-center justify-center rounded-full text-[0.875rem] leading-none font-extrabold',
                      FORM_CLASS[entry.letter],
                    )}
                  >
                    {entry.letter}
                  </span>
                  {entry.penalties && (
                    <span aria-hidden="true" className="type-meta whitespace-nowrap text-ink-500">
                      {PENALTY_NOTE}
                    </span>
                  )}
                  <span className="sr-only">{formEntryLabel(entry)}</span>
                </li>
              ))}
            </ol>
          </dd>
          {/* A visible key: the letters' words are not only for screen readers. */}
          <dd className="mt-2 type-small text-ink-500">
            {formCaption(form.length)}.
            <span aria-hidden="true" className="block">
              {FORM_KEY.map((letter, index) => (
                <Fragment key={letter}>
                  {index > 0 && ', '}
                  <span className="whitespace-nowrap">
                    <span className="font-bold text-ink-900">{letter}</span> {FORM_LABEL[letter]}
                  </span>
                </Fragment>
              ))}
              {anyPenalties && (
                <>
                  {', '}
                  <span className="whitespace-nowrap">
                    <span className="font-bold text-ink-900">{PENALTY_NOTE}</span> na penalty
                  </span>
                </>
              )}
            </span>
          </dd>
        </div>
      )}
    </dl>
  )
}

/**
 * Crest tile 32 px and the club name (14 px / 700, wraps, never cut): the name under the crest
 * below 640 px, beside it from 640 px, where the home side mirrors it.
 */
function StripClub({ club, side }: { club: MatchClub; side: 'home' | 'away' }) {
  return (
    <span
      className={cx(
        'flex min-w-0 flex-col items-center gap-2 text-center sm:flex-row sm:text-left',
        side === 'home' && 'sm:flex-row-reverse sm:text-right',
      )}
    >
      <CrestTile name={club.name} src={club.logo} size="sm" />
      <span className="text-[0.875rem] leading-tight font-bold text-balance break-words text-brand-900">
        {club.name}
      </span>
    </span>
  )
}

/**
 * Score with the outcome chip under it, kickoff day and time, or a status chip (DESIGN.md v2, 7,
 * Stavy zápasu). The link around it carries the words for screen readers (`centreText`).
 */
function StripCentre({ match }: { match: MatchView }) {
  if (match.score) {
    return (
      <span className="flex flex-col items-center gap-2">
        <span className="text-[1.5rem] leading-none font-black tracking-[-0.04em] whitespace-nowrap text-brand-900 tabular-nums">
          {match.score.home}:{match.score.away}
        </span>
        {match.penalties && (
          <span className="-mt-1 type-meta whitespace-nowrap text-ink-500 tabular-nums">
            {penaltiesText(match.penalties)}
          </span>
        )}
        {match.result && <ResultChip result={match.result} onPenalties={match.onPenalties} />}
      </span>
    )
  }
  if (match.status === 'scheduled') {
    return (
      <time
        dateTime={match.kickoff.toISOString()}
        className="flex flex-col items-center gap-1 text-center whitespace-nowrap tabular-nums"
      >
        <span className="type-small font-bold text-brand-900">
          <span className="sr-only">výkop </span>
          {formatShortDate(match.kickoff)}
        </span>
        <span className="text-[1.25rem] leading-none font-black text-brand-900">
          {formatTime(match.kickoff)}
        </span>
      </time>
    )
  }
  return (
    <Chip variant={match.status === 'played' ? 'light' : 'status'}>
      {STATUS_LABEL[match.status]}
    </Chip>
  )
}

/** What the centre shows, as words for the link's accessible name. */
function centreText(match: MatchView): string {
  if (match.score) {
    return [
      `${match.score.home}:${match.score.away}`,
      match.penalties && penaltiesText(match.penalties),
      match.result && resultWords(match.result, match.onPenalties),
    ]
      .filter(Boolean)
      .join(', ')
  }
  if (match.status === 'scheduled') {
    return `výkop ${formatShortDate(match.kickoff)} ${formatTime(match.kickoff)}`
  }
  return STATUS_LABEL[match.status]
}

type StripItemProps = {
  label: string
  match: MatchView | null
  /** Sentence when there is no match. */
  empty: string
  className?: string
}

/** One half of the strip: the eyebrow, both clubs with the centre, the whole row a link. */
function StripItem({ label, match, empty, className }: StripItemProps) {
  if (!match) {
    return (
      <div className={cx('flex min-h-11 flex-col justify-center', className)}>
        <p className="type-eyebrow text-brand-600">{label}</p>
        <p className="mt-2 type-small text-ink-900">{empty}</p>
      </div>
    )
  }

  return (
    <Link
      href={`/zapasy/${match.id}`}
      aria-label={`${label}: ${matchLabel(match)}, ${centreText(match)}`}
      className={cx(
        'group -m-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md p-2 hover:bg-sand-100 motion-safe:transition-colors motion-safe:duration-200 motion-safe:ease-out',
        className,
      )}
    >
      <span className="flex min-w-0 flex-col">
        <span className="type-eyebrow text-brand-600">{label}</span>
        <span className="mt-2 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
          <StripClub club={match.home} side="home" />
          <StripCentre match={match} />
          <StripClub club={match.away} side="away" />
        </span>
      </span>
      <ChevronRight
        size={20}
        aria-hidden="true"
        className="shrink-0 text-ink-500 group-hover:text-brand-900 motion-safe:transition-[translate,color] motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5"
      />
    </Link>
  )
}

/** What the strip under the hero shows: the team's matches, or a note for a team without any. */
export type HeroMatches =
  | {
      /** Newest match that is no longer upcoming, in any status, or null. */
      last: MatchView | null
      /** Next scheduled match that has not kicked off, or null. */
      next: MatchView | null
      /** The team's full programme on /zapasy. */
      programme: string
    }
  | {
      /** Why there are no matches, such as „Předpřípravka hraje turnaje…". */
      note: string
    }

type TeamHeroProps = {
  slug: string
  name: string
  /** `teams.hero_image_url`, or null for the field photo. */
  photo: string | null
  /** „Okresní přebor Nový Jičín", „Turnaje". */
  competition: string
  /** „Dospělí" or „Mládež". */
  category: string
  season: string | null
  facts: TeamFact[]
  form: FormEntry[]
  matches: HeroMatches
  /** False for přípravky: their last match shows „odehráno", never a score. */
  recordsScores: boolean
  /** The team's albums on /galerie (`/galerie?tym=<slug>`), or null when it has none. */
  gallery: string | null
}

const stripClass =
  'mt-8 rounded-lg bg-white/90 p-4 shadow-sm ring-1 ring-white/70 backdrop-blur-xl ring-inset sm:p-5 lg:mt-12 lg:px-6'

/** The strip: the last match and the next one with the link to all matches, or the note. */
function HeroStrip({ matches, recordsScores }: { matches: HeroMatches; recordsScores: boolean }) {
  if ('note' in matches) {
    return (
      <div className={stripClass}>
        <p className="type-eyebrow text-brand-600">Zápasy</p>
        <p className="mt-2 type-body text-ink-900">{matches.note}</p>
      </div>
    )
  }

  const { last, next, programme } = matches
  return (
    <div
      className={cx(
        stripClass,
        'grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-8',
      )}
    >
      <StripItem
        label="Další zápas"
        match={next}
        empty="Zatím nemáme naplánovaný zápas."
        className="lg:order-3"
      />
      <StripItem
        // A match awaiting its report is the last match, not a result.
        label={recordsScores && last?.status === 'played' ? 'Poslední výsledek' : 'Poslední zápas'}
        match={last}
        empty="Zatím nemáme odehraný zápas."
        className="lg:order-1"
      />
      <div className="border-t border-sand-200 pt-4 lg:order-2 lg:border-t-0 lg:pt-0">
        <ButtonLink href={programme} variant="link" size="sm" iconEnd={ArrowRight}>
          Všechna utkání
        </ButtonLink>
      </div>
    </div>
  )
}

/**
 * Team page hero (DESIGN.md v2, 7, Týmy, and 5.1): the team photo in the backdrop frame (82 %
 * wide from 1024 px, stronger sand veil), our crest on a white tile, „NFC Lichnov" with the
 * category and season chips on glass and, when the team has an album, „Fotogalerie" beside them,
 * the competition as an eyebrow, the H1 and the facts. Below
 * 1024 px the photo starts under the text block. Then the strip with the last match and the
 * next match on white /90 with blur, and the link to all matches; a team without league
 * matches gets its note there instead.
 */
export function TeamHero({
  slug,
  name,
  photo,
  competition,
  category,
  season,
  facts,
  form,
  matches,
  recordsScores,
  gallery,
}: TeamHeroProps) {
  return (
    <header className="relative -mt-21 sm:-mt-22">
      <PhotoBackdrop team src={photo} />
      <Container className="pt-33 sm:pt-34 md:pt-42">
        <div className="lg:max-w-[52%]">
          {/* The chips drop under the crest only when an enlarged text leaves them under 10rem. */}
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex size-20 shrink-0 items-center justify-center rounded-lg bg-white p-3 shadow-lg sm:size-24">
              <Image
                src={OUR_CREST}
                alt=""
                width={96}
                height={96}
                loading="eager"
                className="size-full object-contain"
              />
            </span>
            <div className="min-w-0 grow basis-40">
              <p className="type-eyebrow text-ink-500">NFC Lichnov</p>
              <p className="mt-2 flex flex-wrap gap-2">
                <Chip variant="glass" team={slug}>
                  {category}
                </Chip>
                {season && <Chip variant="glass">Sezóna {season}</Chip>}
              </p>
            </div>
            {gallery && (
              <ButtonLink href={gallery} variant="dark" size="sm" iconEnd={ArrowRight}>
                Fotogalerie
              </ButtonLink>
            )}
          </div>

          <p className="mt-10 mb-3 type-eyebrow text-brand-600 md:mt-14">{competition}</p>
          <h1 className="type-h1 text-balance text-brand-900">{name}</h1>
          <Facts facts={facts} form={form} />
        </div>
      </Container>

      <PhotoBackdropBelow team src={photo} />

      <Container className="pb-8 md:pb-10">
        {/* Below 1024 px the team photo shows here, between the text and the strip. */}
        <div aria-hidden="true" className="h-36 sm:h-48 lg:hidden" />
        <HeroStrip matches={matches} recordsScores={recordsScores} />
      </Container>
    </header>
  )
}
