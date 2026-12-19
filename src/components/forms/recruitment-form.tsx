'use client'

import { type ChangeEvent, useState } from 'react'

import {
  FormSuccess,
  formCardClass,
  Honeypot,
  NoScriptNotice,
  ProblemNotice,
  SubmitRow,
  useFormSubmit,
} from '@/components/forms/form-kit'
import { SelectField, TextAreaField, TextField } from '@/components/ui/field'
import { isAcceptedBirthYear, RECRUITMENT_TEAMS, suggestTeam } from '@/config/recruitment'
import { recruitmentFormTexts as texts } from '@/content/forms'
import { sendRecruitmentForm } from '@/lib/forms/actions'
import { LIMITS, RECRUITMENT_FIELDS, type RecruitmentField } from '@/lib/forms/fields'

const ID_PREFIX = 'nabor'

const FIELD_IDS: Record<RecruitmentField, string> = {
  parentName: `${ID_PREFIX}-rodic`,
  email: `${ID_PREFIX}-email`,
  phone: `${ID_PREFIX}-telefon`,
  childName: `${ID_PREFIX}-dite`,
  birthYear: `${ID_PREFIX}-rok`,
  team: `${ID_PREFIX}-tym`,
  note: `${ID_PREFIX}-poznamka`,
}

function fieldId(field: RecruitmentField): string {
  return FIELD_IDS[field]
}

/**
 * The recruitment form on /nabor: parent's name, e-mail and phone, the child's name and year of
 * birth (only the year), the team suggested from the year (the parent may change it) and a note.
 */
export function RecruitmentForm() {
  // A new key brings back an empty form after a successful send.
  const [round, setRound] = useState(0)
  return <RecruitmentFormBody key={round} onAgain={() => setRound((value) => value + 1)} />
}

function RecruitmentFormBody({ onAgain }: { onAgain: () => void }) {
  const { state, pending, onSubmit, noticeRef } = useFormSubmit(
    sendRecruitmentForm,
    RECRUITMENT_FIELDS,
    fieldId,
  )
  const { errors } = state
  const [team, setTeam] = useState('')
  // Once the parent picks a team, a new year no longer overwrites it.
  const [teamChosen, setTeamChosen] = useState(false)
  const [suggested, setSuggested] = useState(false)

  function onYearChange(event: ChangeEvent<HTMLInputElement>) {
    if (teamChosen) return
    const value = event.target.value.trim()
    if (!/^\d{4}$/.test(value)) return
    const year = Number(value)
    const now = new Date()
    // A year the form refuses (2030, 1990) gets no suggestion and clears an earlier one.
    if (!isAcceptedBirthYear(year, now)) {
      setTeam('')
      setSuggested(false)
      return
    }
    setTeam(suggestTeam(year, now)?.slug ?? '')
    setSuggested(true)
  }

  function onTeamChange(event: ChangeEvent<HTMLSelectElement>) {
    setTeam(event.target.value)
    setTeamChosen(true)
  }

  if (state.status === 'sent') {
    return (
      <div className={formCardClass}>
        <FormSuccess texts={texts} onAgain={onAgain} />
      </div>
    )
  }

  return (
    <div className={formCardClass}>
      <NoScriptNotice texts={texts} />
      <form method="post" noValidate onSubmit={onSubmit} className="relative grid gap-6">
        <Honeypot idPrefix={ID_PREFIX} />
        <fieldset className="grid gap-6">
          <legend className="mb-4 type-eyebrow text-brand-600">Dítě</legend>
          <TextField
            id={FIELD_IDS.childName}
            name="childName"
            label="Jméno a příjmení dítěte"
            required
            autoComplete="off"
            maxLength={LIMITS.name}
            error={errors.childName}
          />
          <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
            <TextField
              id={FIELD_IDS.birthYear}
              name="birthYear"
              label="Rok narození"
              hint="Stačí rok, například 2018."
              inputMode="numeric"
              autoComplete="off"
              required
              maxLength={4}
              onChange={onYearChange}
              error={errors.birthYear}
            />
            <SelectField
              id={FIELD_IDS.team}
              name="team"
              label="Tým"
              hint={
                suggested && !teamChosen
                  ? 'Navrženo podle roku narození. Můžeš ho změnit.'
                  : 'Navrhneme podle roku narození.'
              }
              value={team}
              onChange={onTeamChange}
              error={errors.team}
            >
              <option value="">Nevím, poraďte</option>
              {RECRUITMENT_TEAMS.map((option) => (
                <option key={option.slug} value={option.slug}>
                  {option.name}
                </option>
              ))}
            </SelectField>
          </div>
        </fieldset>
        <div className="border-t border-sand-200 pt-6">
          <fieldset className="grid gap-6">
            <legend className="mb-4 type-eyebrow text-brand-600">Rodič</legend>
            <TextField
              id={FIELD_IDS.parentName}
              name="parentName"
              label="Jméno a příjmení rodiče"
              autoComplete="name"
              required
              maxLength={LIMITS.name}
              error={errors.parentName}
            />
            <div className="grid gap-6 sm:grid-cols-2 sm:gap-4">
              <TextField
                id={FIELD_IDS.email}
                name="email"
                type="email"
                label="E-mail"
                autoComplete="email"
                required
                maxLength={LIMITS.email}
                error={errors.email}
              />
              <TextField
                id={FIELD_IDS.phone}
                name="phone"
                type="tel"
                label="Telefon"
                autoComplete="tel"
                required
                maxLength={LIMITS.phone}
                error={errors.phone}
              />
            </div>
          </fieldset>
        </div>
        <TextAreaField
          id={FIELD_IDS.note}
          name="note"
          label="Poznámka"
          optional
          hint="Například jestli už dítě hrálo, nebo dotaz na trenéra."
          rows={4}
          maxLength={LIMITS.note}
          error={errors.note}
        />
        <ProblemNotice status={state.status} texts={texts} ref={noticeRef} />
        <SubmitRow pending={pending} texts={texts} />
      </form>
    </div>
  )
}
