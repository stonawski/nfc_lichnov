'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, useTransition } from 'react'

import {
  type SaveResult,
  type SlugCheck,
  checkSlug,
  saveArticle,
} from '@/app/admin/(panel)/clanky/actions'
import { CoverField } from '@/components/admin/cover-field'
import { DeleteArticle } from '@/components/admin/delete-article'
import { DraftNotice } from '@/components/admin/draft-notice'
import {
  Field,
  PanelHeading,
  SelectControl,
  describedBy,
  inputClass,
  linkClass,
  saveBarClass,
  statusToneClass,
  titleInputClass,
  YouthNamesNote,
} from '@/components/admin/form'
import { MediaField } from '@/components/admin/media-field'
import { StatusChip } from '@/components/admin/news-table'
import { useDraft } from '@/components/admin/use-draft'
import { useUnsavedChanges } from '@/components/admin/use-unsaved-changes'
import { Button } from '@/components/ui/button'
import { CheckboxField } from '@/components/ui/field'
import { NEWS_CATEGORIES } from '@/config/news'
import {
  type ArticleField,
  type ArticleInput,
  type ArticleMedia,
  EXCERPT_MAX,
  type FieldErrors,
  SLUG_MAX,
  SLUG_PATTERN,
  TITLE_MAX,
  parseArticleInput,
  slugify,
  validateArticle,
} from '@/lib/admin/article-form'
import { draftKey } from '@/lib/admin/draft'
import type { EditorOptions, MatchOption } from '@/lib/admin/news'
import { articleEditPath, articlePreviewPath } from '@/lib/admin/paths'
import { fromPragueDateTimeInput, toPragueDateTimeInput } from '@/lib/kickoff'
import { articleHref } from '@/lib/news-view'

type ArticleEditorProps = {
  initial: ArticleInput
  /** Not in the database yet: its id was generated for this form. */
  isNew: boolean
  /** `news.category` as stored, to explain a value outside the fixed list. */
  storedCategory: string | null
  options: EditorOptions
  /** Came here right after creating the post. */
  justSaved?: boolean
}

type Status = { tone: 'success' | 'error'; text: string }

/** Fields in page order, with the id of the control to focus when it is invalid. */
const FIELD_IDS: [ArticleField, string][] = [
  ['title', 'nazev'],
  ['slug', 'adresa'],
  ['excerpt', 'perex'],
  ['publishedAt', 'datum-publikace'],
  ['category', 'kategorie'],
  ['teamId', 'tym'],
  ['matchId', 'zapas'],
  ['coverImage', 'titulni-fotka'],
  ['content', 'text'],
  ['media', 'media'],
]

function focusFirstError(errors: FieldErrors) {
  const entry = FIELD_IDS.find(([field]) => errors[field])
  if (entry) document.getElementById(entry[1])?.focus()
}

const sameArticle = (a: ArticleInput, b: ArticleInput) => JSON.stringify(a) === JSON.stringify(b)

const GROUP_LABELS: Record<MatchOption['group'], string> = {
  upcoming: 'Nadcházející',
  past: 'Odehrané',
  other: 'Dříve přiřazený',
}

/** `datetime-local` in Prague time. Keeps half-typed values local until they are complete. */
function PublishedAtInput({
  value,
  invalid,
  onChange,
}: {
  value: string | null
  invalid: boolean
  onChange: (value: string | null) => void
}) {
  const format = (iso: string | null) => (iso ? toPragueDateTimeInput(new Date(iso)) : '')
  const [text, setText] = useState(() => format(value))
  const [shown, setShown] = useState(value)
  if (value !== shown) {
    setShown(value)
    setText(format(value))
  }

  return (
    <input
      id="datum-publikace"
      type="datetime-local"
      value={text}
      onChange={(event) => {
        setText(event.target.value)
        const instant = fromPragueDateTimeInput(event.target.value)
        const next = instant ? instant.toISOString() : event.target.value ? shown : null
        setShown(next)
        onChange(next)
      }}
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy('datum-publikace', { hint: true, error: invalid })}
      className={inputClass}
    />
  )
}

/**
 * The article form: everything is local state until „Uložit“ sends it to the `saveArticle`
 * server action at once (post, media order, cover). Uploads go to R2 right away; files that end
 * up unused are deleted after the next save.
 */
export function ArticleEditor({
  initial,
  isNew,
  storedCategory,
  options,
  justSaved = false,
}: ArticleEditorProps) {
  const router = useRouter()
  const [values, setValues] = useState(initial)
  const [baseline, setBaseline] = useState(initial)
  const [exists, setExists] = useState(!isNew)
  const [saved, setSaved] = useState({
    title: initial.title,
    slug: initial.slug,
    published: initial.published,
  })
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [status, setStatus] = useState<Status | null>(
    justSaved ? { tone: 'success', text: 'Uloženo.' } : null,
  )
  const [saving, startSaving] = useTransition()
  const [busyUploads, setBusyUploads] = useState(0)
  const [slugCheck, setSlugCheck] = useState<(SlugCheck & { slug: string }) | null>(null)

  /** Files uploaded in this session; those dropped again are deleted on the next save. */
  const sessionUploads = useRef(new Set<string>())
  const discarded = useRef(new Set<string>())

  const dirty = !sameArticle(values, baseline)
  useUnsavedChanges(dirty || busyUploads > 0)
  const draft = useDraft({
    storageKey: draftKey('clanek', isNew ? null : initial.id),
    isNew,
    initial,
    values,
    baseline,
    dirty,
    parse: parseArticleInput,
  })

  /**
   * Brings back what the tab held before it was closed or discarded. A new post takes the
   * draft's id, so its uploads stay under news/<id>/. Files of the lost session are not added
   * to `sessionUploads`: dropping them again leaves them in R2 rather than risk a delete.
   */
  function restoreDraft() {
    const restored = draft.restore()
    if (!restored) return
    setValues(restored)
    setSlugTouched(!isNew || restored.slug !== slugify(restored.title))
    setErrors({})
    setStatus(null)
    document.getElementById('nazev')?.focus()
  }

  function discardDraft() {
    draft.discard()
    document.getElementById('nazev')?.focus()
  }

  // "?ulozeno=1" only carries the message over from /novy; drop it from the address.
  useEffect(() => {
    if (justSaved) window.history.replaceState(null, '', articleEditPath(initial.id))
  }, [justSaved, initial.id])

  // Is the slug free? Checked 400 ms after typing stops; the save checks again.
  useEffect(() => {
    const slug = values.slug.trim()
    if (!SLUG_PATTERN.test(slug)) return
    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const result = await checkSlug(slug, values.id)
        if (!cancelled) setSlugCheck({ ...result, slug })
      } catch {
        // Only a hint; the save checks for real.
      }
    }, 400)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [values.slug, values.id])
  const slugState = slugCheck?.slug === values.slug.trim() ? slugCheck : null

  function update(patch: Partial<ArticleInput>) {
    setValues((current) => ({ ...current, ...patch }))
    setErrors((current) => {
      const next = { ...current }
      for (const key of Object.keys(patch)) delete next[key as ArticleField]
      return next
    })
  }

  function discard(url: string | null) {
    if (url && sessionUploads.current.has(url)) discarded.current.add(url)
  }

  const onBusyChange = useCallback((busy: boolean) => {
    setBusyUploads((count) => Math.max(0, count + (busy ? 1 : -1)))
  }, [])

  const save = useCallback(() => {
    if (saving) return
    if (busyUploads > 0) {
      setStatus({ tone: 'error', text: 'Počkejte, až se dokončí nahrávání.' })
      return
    }
    const check = validateArticle(values, new Date())
    const nextErrors: FieldErrors = check.ok ? {} : { ...check.errors }
    if (slugState?.status === 'taken') {
      nextErrors.slug ??= `Tuto adresu už má článek „${slugState.title}“.`
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setStatus({ tone: 'error', text: 'Opravte zvýrazněná pole.' })
      focusFirstError(nextErrors)
      return
    }

    const snapshot = values
    const discardedNow = [...discarded.current]
    setStatus(null)
    startSaving(async () => {
      let result: SaveResult
      try {
        result = await saveArticle(snapshot, discardedNow)
      } catch (error) {
        console.error(error)
        setStatus({ tone: 'error', text: 'Spojení se serverem selhalo. Zkuste uložit znovu.' })
        return
      }
      if (!result.ok) {
        setErrors(result.fieldErrors ?? {})
        setStatus({ tone: 'error', text: result.error })
        if (result.fieldErrors) focusFirstError(result.fieldErrors)
        return
      }

      for (const url of discardedNow) discarded.current.delete(url)
      const publishedAt = result.publishedAt
      setBaseline({ ...snapshot, publishedAt })
      setValues((current) =>
        current.publishedAt === snapshot.publishedAt ? { ...current, publishedAt } : current,
      )
      setSaved({ title: snapshot.title.trim(), slug: result.slug, published: result.published })
      setErrors({})
      setStatus({ tone: 'success', text: 'Uloženo.' })
      if (!exists) {
        setExists(true)
        router.replace(`${articleEditPath(snapshot.id)}?ulozeno=1`)
      }
    })
  }, [busyUploads, exists, router, saving, slugState, values])

  // Ctrl+S / Cmd+S saves.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        save()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [save])

  const team = options.teams.find((option) => option.id === values.teamId)
  const matchOptions = options.matches.filter(
    (match) => (team && match.teamSlug === team.slug) || match.id === values.matchId,
  )
  const slugChanged = exists && saved.published && values.slug.trim() !== saved.slug
  const categoryNote =
    !values.category && storedCategory?.trim()
      ? `Uložená kategorie „${storedCategory.trim()}“ není v seznamu. Vyberte jednu z nabídky.`
      : undefined

  let slugHint: string
  if (slugState?.status === 'taken' && !errors.slug) {
    slugHint = `Tuto adresu už má článek „${slugState.title}“.`
  } else if (slugChanged) {
    slugHint = 'Článek je zveřejněný: po změně adresy přestanou fungovat staré odkazy na něj.'
  } else {
    slugHint = `Adresa na webu: /aktuality/${values.slug.trim() || '…'}`
  }

  let statusText: Status | { tone: 'muted'; text: string } | null = status
  if (saving) statusText = { tone: 'muted', text: 'Ukládám…' }
  else if (status?.tone !== 'error' && dirty)
    statusText = { tone: 'muted', text: 'Neuložené změny' }

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <StatusChip published={saved.published && exists} />
        {!exists && <span className="type-small text-ink-500">Zatím neuloženo</span>}
      </div>
      <h1 className="mt-3 type-h2 text-balance text-brand-900">
        {exists ? saved.title || 'Bez názvu' : 'Nový článek'}
      </h1>
      {draft.pending && (
        <DraftNotice
          kind="clanek"
          draft={draft.pending}
          onRestore={restoreDraft}
          onDiscard={discardDraft}
        />
      )}

      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          save()
        }}
        className="mt-8"
      >
        {/*
          DOM order is the phone order: title, address and perex, then the side panels
          (publication, category, cover), then the long text and media, so a volunteer on a
          phone fills in the short fields before the 18-row text. From 1024 px the side panels
          span both rows of the right column, as before.
        */}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-6">
          <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-1">
            <Field id="nazev" label="Název" error={errors.title}>
              <input
                id="nazev"
                value={values.title}
                maxLength={TITLE_MAX}
                onChange={(event) => {
                  const title = event.target.value
                  update(slugTouched ? { title } : { title, slug: slugify(title) })
                }}
                aria-invalid={errors.title ? true : undefined}
                aria-describedby={describedBy('nazev', { error: Boolean(errors.title) })}
                className={titleInputClass}
              />
            </Field>

            <Field
              id="adresa"
              label="Adresa článku"
              hint={slugHint}
              error={errors.slug}
              aside={
                <button
                  type="button"
                  onClick={() => {
                    setSlugTouched(false)
                    update({ slug: slugify(values.title) })
                  }}
                  className={linkClass}
                >
                  Podle názvu
                </button>
              }
            >
              <input
                id="adresa"
                value={values.slug}
                maxLength={SLUG_MAX}
                spellCheck={false}
                autoCapitalize="off"
                onChange={(event) => {
                  setSlugTouched(true)
                  update({ slug: event.target.value.toLowerCase().replace(/\s+/g, '-') })
                }}
                aria-invalid={errors.slug || slugState?.status === 'taken' ? true : undefined}
                aria-describedby={describedBy('adresa', {
                  hint: true,
                  error: Boolean(errors.slug),
                })}
                className={inputClass}
              />
            </Field>

            <Field
              id="perex"
              label="Perex"
              optional
              hint="Krátké shrnutí pod nadpisem a v přehledu článků."
              error={errors.excerpt}
              aside={
                <span
                  className={`type-meta tabular-nums ${
                    values.excerpt.trim().length > EXCERPT_MAX ? 'text-error' : 'text-ink-500'
                  }`}
                >
                  {values.excerpt.trim().length} / {EXCERPT_MAX}
                </span>
              }
            >
              <textarea
                id="perex"
                rows={3}
                maxLength={EXCERPT_MAX}
                value={values.excerpt}
                onChange={(event) => update({ excerpt: event.target.value })}
                aria-invalid={errors.excerpt ? true : undefined}
                aria-describedby={describedBy('perex', {
                  hint: true,
                  error: Boolean(errors.excerpt),
                })}
                className={inputClass}
              />
            </Field>
          </div>

          <aside className="flex flex-col gap-10 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <section aria-labelledby="publikace-nadpis" className="flex flex-col gap-5">
              <PanelHeading id="publikace-nadpis">Publikace</PanelHeading>
              <CheckboxField
                id="publikovano"
                label={<span className="font-bold">Publikováno</span>}
                hint="Vypnuté = koncept, vidí ho jen správci."
                checked={values.published}
                onChange={(event) => {
                  const published = event.target.checked
                  update({
                    published,
                    publishedAt:
                      published && !values.publishedAt
                        ? new Date().toISOString()
                        : values.publishedAt,
                  })
                }}
              />
              <Field
                id="datum-publikace"
                label="Datum publikace"
                hint="Při prvním zveřejnění se nastaví na teď. Podle něj se řadí články. Budoucí datum web zatím neumí."
                error={errors.publishedAt}
              >
                <PublishedAtInput
                  value={values.publishedAt}
                  invalid={Boolean(errors.publishedAt)}
                  onChange={(publishedAt) => update({ publishedAt })}
                />
              </Field>
              <CheckboxField
                id="zvyraznit"
                label={<span className="font-bold">Zvýrazněný článek</span>}
                hint="Nejnovější zvýrazněný článek je velký na úvodní stránce."
                checked={values.featured}
                onChange={(event) => update({ featured: event.target.checked })}
              />
            </section>

            <section aria-labelledby="zarazeni-nadpis" className="flex flex-col gap-5">
              <PanelHeading id="zarazeni-nadpis">Zařazení</PanelHeading>
              <Field id="kategorie" label="Kategorie" hint={categoryNote} error={errors.category}>
                <SelectControl
                  id="kategorie"
                  value={values.category}
                  onChange={(event) => update({ category: event.target.value })}
                  aria-invalid={errors.category ? true : undefined}
                  aria-describedby={describedBy('kategorie', {
                    hint: Boolean(categoryNote),
                    error: Boolean(errors.category),
                  })}
                >
                  <option value="">Vyberte kategorii</option>
                  {NEWS_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </SelectControl>
              </Field>
              <Field id="tym" label="Tým" error={errors.teamId}>
                <SelectControl
                  id="tym"
                  value={values.teamId}
                  onChange={(event) => {
                    const teamId = event.target.value
                    const slug = options.teams.find((option) => option.id === teamId)?.slug
                    const match = options.matches.find((option) => option.id === values.matchId)
                    update({ teamId, matchId: match && match.teamSlug === slug ? match.id : '' })
                  }}
                >
                  <option value="">Celý klub</option>
                  {options.teams.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                      {option.active ? '' : ' (neaktivní)'}
                    </option>
                  ))}
                </SelectControl>
              </Field>
              <Field
                id="zapas"
                label="Zápas"
                hint={
                  team || values.matchId
                    ? 'Zápasy vybraného týmu v aktuální sezoně.'
                    : 'Nejdřív vyberte tým.'
                }
                error={errors.matchId}
              >
                <SelectControl
                  id="zapas"
                  value={values.matchId}
                  disabled={!team && !values.matchId}
                  onChange={(event) => update({ matchId: event.target.value })}
                  aria-describedby={describedBy('zapas', {
                    hint: true,
                    error: Boolean(errors.matchId),
                  })}
                >
                  <option value="">Bez zápasu</option>
                  {(['upcoming', 'past', 'other'] as const).map((group) => {
                    const groupOptions = matchOptions.filter((match) => match.group === group)
                    if (groupOptions.length === 0) return null
                    return (
                      <optgroup key={group} label={GROUP_LABELS[group]}>
                        {groupOptions.map((match) => (
                          <option key={match.id} value={match.id}>
                            {match.label}
                          </option>
                        ))}
                      </optgroup>
                    )
                  })}
                </SelectControl>
              </Field>
            </section>

            <CoverField
              articleId={values.id}
              value={values.coverImage}
              error={errors.coverImage}
              onUploaded={(url) => {
                sessionUploads.current.add(url)
                discard(values.coverImage)
                update({ coverImage: url })
              }}
              onRemove={() => {
                discard(values.coverImage)
                update({ coverImage: null })
              }}
              onBusyChange={onBusyChange}
            />
          </aside>

          <div className="flex min-w-0 flex-col gap-6 lg:col-start-1 lg:row-start-2">
            <Field
              id="text"
              label="Text článku"
              optional
              hint={
                <>
                  Prázdný řádek = nový odstavec. Adresy začínající https:// se na webu zobrazí jako
                  odkazy. <YouthNamesNote />
                </>
              }
              error={errors.content}
            >
              <textarea
                id="text"
                rows={18}
                value={values.content}
                onChange={(event) => update({ content: event.target.value })}
                aria-invalid={errors.content ? true : undefined}
                aria-describedby={describedBy('text', {
                  hint: true,
                  error: Boolean(errors.content),
                })}
                className={inputClass}
              />
            </Field>

            <MediaField
              articleId={values.id}
              items={values.media}
              error={errors.media}
              onChange={(media) => update({ media })}
              onUploaded={(item: ArticleMedia) => {
                sessionUploads.current.add(item.url)
                setValues((current) => ({ ...current, media: [...current.media, item] }))
              }}
              onRemove={(item) => {
                discard(item.url)
                update({ media: values.media.filter((other) => other.id !== item.id) })
              }}
              onBusyChange={onBusyChange}
            />
          </div>
        </div>

        <div className={saveBarClass}>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button
              type="submit"
              disabled={saving || busyUploads > 0}
              className="disabled:cursor-wait"
            >
              {saving ? 'Ukládám…' : 'Uložit'}
            </Button>
            <p role="status" aria-live="polite" className="min-w-0 flex-1 type-small">
              {statusText && (
                <span className={statusToneClass[statusText.tone]}>{statusText.text}</span>
              )}
            </p>
            {!exists && (
              <span className="type-small text-ink-500">
                Náhled půjde otevřít po prvním uložení.
              </span>
            )}
            {exists && (
              <span className="flex flex-wrap gap-x-5">
                <a
                  href={articlePreviewPath(values.id)}
                  target="_blank"
                  rel="noopener"
                  className={linkClass}
                >
                  Náhled
                  <span className="sr-only"> uložené verze (otevře se v novém okně)</span>
                </a>
                {saved.published && (
                  <a
                    href={articleHref({ slug: saved.slug })}
                    target="_blank"
                    rel="noopener"
                    className={linkClass}
                  >
                    Na webu
                    <span className="sr-only"> (otevře se v novém okně)</span>
                  </a>
                )}
              </span>
            )}
          </div>
        </div>
      </form>

      {exists && <DeleteArticle articleId={values.id} title={saved.title} />}
    </>
  )
}
