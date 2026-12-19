import { ArrowDown, Info, Mail, Phone, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import { Suspense } from 'react'

import { DarkPanel } from '@/components/club/dark-panel'
import { TrainingCards } from '@/components/club/training-cards'
import { RecruitmentForm } from '@/components/forms/recruitment-form'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/data-state'
import { PageHeader } from '@/components/ui/page-header'
import { SectionHeading } from '@/components/ui/section-heading'
import { club, clubEmailHref, clubPhoneHref } from '@/config/club'
import { youngestFirst } from '@/config/recruitment'
import { isAdultTeam } from '@/config/teams'
import { trainingsNotice } from '@/config/trainings'
import { recruitmentFormTexts } from '@/content/forms'
import {
  RECRUITMENT_FORM_ID,
  recruitmentCall,
  recruitmentLead,
  recruitmentSteps,
  youthPrivacyNote,
} from '@/content/recruitment'
import { type HomeTeamTile, getHomeTeams } from '@/lib/teams'

// The youth teams come from Supabase.
export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Nábor dětí',
  description:
    'Přiveď dítě na fotbal do NFC Lichnov. Děti od předpřípravky po dorost trénují přímo v Lichnově, první trénink je zdarma. Přihlášku vyplníš online.',
  alternates: { canonical: '/nabor' },
}

const STEPS_ID = 'jak-zacit'
const TRAININGS_ID = 'treninky'
const FORM_ID = RECRUITMENT_FORM_ID
const CALL_ID = 'ozvi-se'

async function YouthTrainings() {
  let teams: HomeTeamTile[]
  try {
    // Youngest first: most parents come for a přípravka.
    teams = youngestFirst((await getHomeTeams()).filter((team) => !isAdultTeam(team.slug)))
  } catch (error) {
    console.error(error)
    return <ErrorState />
  }
  if (teams.length === 0) {
    return (
      <EmptyState title="Týmy mládeže právě chystáme">
        Rozpis tréninků doplníme na začátku sezóny. Do té doby se nám ozvi.
      </EmptyState>
    )
  }
  return <TrainingCards teams={teams} />
}

export default function RecruitmentPage() {
  return (
    <>
      <PageHeader
        eyebrow="Nábor dětí"
        title="Přiveď dítě"
        accent="na fotbal."
        lead={recruitmentLead}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href={`#${FORM_ID}`} iconEnd={ArrowDown}>
            Přihlásit dítě
          </ButtonLink>
          <ButtonLink href={`#${TRAININGS_ID}`} variant="light" iconEnd={ArrowDown}>
            Kdy trénujeme
          </ButtonLink>
          <ButtonLink href={clubPhoneHref} variant="light" iconStart={Phone}>
            <span className="sr-only">Zavolat </span>
            {club.phone}
          </ButtonLink>
        </div>
      </PageHeader>

      {/* No surface of its own: below 1024 px the hero photo runs on behind the step cards. */}
      <Container as="section" aria-labelledby={STEPS_ID} className="pb-16 md:pb-24">
        <h2 id={STEPS_ID} className="sr-only">
          Jak začít
        </h2>
        <ol className="grid gap-4 md:grid-cols-3 lg:gap-6">
          {recruitmentSteps.map((step, index) => (
            <li
              key={step.title}
              className="rounded-lg border border-sand-200 bg-card p-6 sm:rounded-xl md:p-8"
            >
              <p aria-hidden="true" className="type-figure text-brand-500 tabular-nums">
                {String(index + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-4 type-h3 text-balance text-brand-900">{step.title}</h3>
              <p className="mt-3 type-body text-ink-500">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>

      <section
        id={TRAININGS_ID}
        aria-labelledby={`${TRAININGS_ID}-nadpis`}
        className="bg-sand-100 py-16 md:py-24"
      >
        <Container>
          <SectionHeading
            id={`${TRAININGS_ID}-nadpis`}
            eyebrow="Tréninky mládeže"
            title="Kdy"
            accent="trénujeme."
            lead="Všechny týmy trénují na hřišti v Lichnově."
          />
          <div className="mt-8">
            <Suspense
              fallback={
                <Skeleton
                  shape="card"
                  count={3}
                  cardClassName="h-72"
                  className="md:grid-cols-2 lg:grid-cols-3 lg:gap-6"
                />
              }
            >
              <YouthTrainings />
            </Suspense>
          </div>
          <p className="mt-8 flex max-w-[70ch] items-start gap-3 type-body text-pretty text-ink-900">
            <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-brand-600" />
            {trainingsNotice}
          </p>
          <p className="mt-4 flex max-w-[70ch] items-start gap-3 type-small text-ink-500">
            <ShieldCheck size={20} aria-hidden="true" className="shrink-0 text-brand-600" />
            {youthPrivacyNote}
          </p>
        </Container>
      </section>

      <section
        id={FORM_ID}
        aria-labelledby={`${FORM_ID}-nadpis`}
        className="bg-white py-16 md:py-24"
      >
        <Container>
          <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading
                id={`${FORM_ID}-nadpis`}
                eyebrow={recruitmentFormTexts.eyebrow}
                title={recruitmentFormTexts.title}
                accent={recruitmentFormTexts.accent}
                lead={recruitmentFormTexts.lead}
              />
              <p className="mt-6 flex items-center gap-3 type-body text-ink-900">
                <Phone size={20} aria-hidden="true" className="shrink-0 text-brand-600" />
                <span>
                  Raději telefonem? Zavolej na{' '}
                  <a
                    href={clubPhoneHref}
                    className="font-bold whitespace-nowrap text-brand-600 underline decoration-brand-500 decoration-2 underline-offset-4 hover:text-brand-900"
                  >
                    {club.phone}
                  </a>
                  .
                </span>
              </p>
            </div>
            <RecruitmentForm />
          </div>
        </Container>
      </section>

      <section aria-labelledby={CALL_ID} className="bg-sand-100 py-16 md:py-24">
        <Container>
          <DarkPanel
            id={CALL_ID}
            eyebrow="Nábor"
            title={recruitmentCall.title}
            accent={recruitmentCall.accent}
            text={<p>{recruitmentCall.text}</p>}
            actions={
              <>
                <ButtonLink href={clubPhoneHref} variant="on-dark" iconStart={Phone}>
                  Zavolat {club.phone}
                </ButtonLink>
                <ButtonLink href={clubEmailHref} variant="ghost" iconStart={Mail}>
                  Napsat e-mail
                </ButtonLink>
              </>
            }
          />
        </Container>
      </section>
    </>
  )
}
